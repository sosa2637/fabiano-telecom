import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const admin = await requireAdminAuth();

    const products = await prisma.product.findMany({
      include: {
        category: true,
        brand: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "SKU",
      "Nom du Produit",
      "Catégorie",
      "Marque",
      "Modèle",
      "État",
      "Stock",
      "Prix Normal (FCFA)",
      "Prix Promotionnel (FCFA)",
      "En Promotion",
      "Mis en Avant",
      "Nouveauté",
      "Actif",
      "Garantie",
      "Date de Création",
    ];

    const escapeCsv = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = products.map((p) => [
      escapeCsv(p.sku),
      escapeCsv(p.name),
      escapeCsv(p.category.name),
      escapeCsv(p.brand.name),
      escapeCsv(p.model || ""),
      escapeCsv(p.condition),
      escapeCsv(p.stock),
      escapeCsv(p.price),
      escapeCsv(p.promoPrice || ""),
      escapeCsv(p.isPromo ? "OUI" : "NON"),
      escapeCsv(p.isFeatured ? "OUI" : "NON"),
      escapeCsv(p.isNew ? "OUI" : "NON"),
      escapeCsv(p.isActive ? "ACTIF" : "INACTIF"),
      escapeCsv(p.warranty),
      escapeCsv(new Date(p.createdAt).toISOString().split("T")[0]),
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\r\n");

    await logAdminAction(
      admin.userId,
      "EXPORT_PRODUCTS",
      "Product",
      null,
      `Export de ${products.length} produits au format CSV`
    );

    const filename = `catalogue-produits-fabiano-telecom-${new Date().toISOString().split("T")[0]}.csv`;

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
    console.error("Export products error:", error);
    return NextResponse.json({ error: "Erreur lors de l'export CSV" }, { status: 500 });
  }
}
