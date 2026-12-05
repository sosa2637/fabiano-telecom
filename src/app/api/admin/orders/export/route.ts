import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await requireAdminAuth();

    const orders = await prisma.order.findMany({
      include: {
        customer: true,
        delivery: { include: { shippingCompany: true, deliveryZone: true } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // En-tête CSV avec BOM UTF-8 pour Excel
    const headers = [
      "Numéro Commande",
      "Date",
      "Client",
      "Téléphone",
      "WhatsApp",
      "Ville",
      "Quartier / Adresse",
      "Mode de Livraison",
      "Transporteur / Agence",
      "Numéro de Suivi",
      "Total (FCFA)",
      "Méthode de Paiement",
      "Statut Paiement",
      "Statut Commande",
      "Code Promo",
    ];

    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = orders.map((o) => [
      escapeCsv(o.orderNumber),
      escapeCsv(new Date(o.createdAt).toLocaleString("fr-FR")),
      escapeCsv(o.customer.fullName),
      escapeCsv(o.customer.phone),
      escapeCsv(o.customer.whatsapp || o.customer.phone),
      escapeCsv(o.customer.city),
      escapeCsv([o.customer.district, o.customer.address].filter(Boolean).join(" - ")),
      escapeCsv(o.deliveryType),
      escapeCsv(o.delivery?.shippingCompany?.name || "Coursier Yaoundé / Boutique"),
      escapeCsv(o.delivery?.trackingNumber || "N/A"),
      escapeCsv(o.totalAmount),
      escapeCsv(o.paymentMethod),
      escapeCsv(o.paymentStatus),
      escapeCsv(o.status),
      escapeCsv(o.promoCode || ""),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\r\n");

    await logAdminAction(
      admin.userId,
      "EXPORT_ORDERS",
      "Order",
      null,
      `Export de ${orders.length} commandes au format CSV`
    );

    const filename = `commandes-fabiano-telecom-${new Date().toISOString().split("T")[0]}.csv`;

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    console.error("Export orders error:", error);
    return NextResponse.json({ error: "Erreur lors de l'export CSV" }, { status: 500 });
  }
}
