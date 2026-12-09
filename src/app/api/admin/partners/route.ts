import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminAuth();
    const [partners, products, offers] = await Promise.all([
      prisma.supplierPartner.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
      prisma.product.findMany({ where: { isActive: true }, select: { id: true, name: true, sku: true, brand: { select: { name: true } } }, orderBy: { name: "asc" } }),
      prisma.partnerOffer.findMany({
        include: {
          partner: { select: { id: true, name: true, phone: true, whatsapp: true } },
          product: { select: { id: true, name: true, sku: true, stock: true } },
        },
        orderBy: { updatedAt: "desc" },
      }),
    ]);
    return NextResponse.json({ partners, products, offers });
  } catch (error: any) {
    return NextResponse.json({ error: error.message === "UNAUTHORIZED" ? "Non autorisé" : "Erreur serveur" }, { status: error.message === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();

    if (body.action === "create_partner") {
      const name = String(body.name || "").trim();
      if (!name) return NextResponse.json({ error: "Le nom du partenaire est obligatoire." }, { status: 400 });
      const partner = await prisma.supplierPartner.create({
        data: {
          name,
          contactName: String(body.contactName || "").trim() || null,
          phone: String(body.phone || "").trim() || null,
          whatsapp: String(body.whatsapp || "").trim() || null,
          address: String(body.address || "").trim() || null,
          notes: String(body.notes || "").trim() || null,
        },
      });
      await logAdminAction(admin.userId, "CREATE_PARTNER", "SupplierPartner", partner.id, partner.name);
      return NextResponse.json(partner, { status: 201 });
    }

    if (body.action === "create_offer") {
      const productId = String(body.productId || "");
      const partnerId = String(body.partnerId || "");
      const price = body.price === "" || body.price == null ? null : Number(body.price);
      const quantityReported = body.quantityReported === "" || body.quantityReported == null ? null : Number(body.quantityReported);
      const availability = ["AVAILABLE", "OUT_OF_STOCK", "TO_CONFIRM"].includes(body.availability) ? body.availability : "TO_CONFIRM";
      if (!productId || !partnerId) return NextResponse.json({ error: "Produit et partenaire obligatoires." }, { status: 400 });
      if (price !== null && (!Number.isFinite(price) || price < 0)) return NextResponse.json({ error: "Prix invalide." }, { status: 400 });
      if (quantityReported !== null && (!Number.isInteger(quantityReported) || quantityReported < 0)) return NextResponse.json({ error: "Quantité invalide." }, { status: 400 });
      const offer = await prisma.partnerOffer.create({
        data: {
          productId, partnerId, price, quantityReported,
          availability,
          condition: String(body.condition || "Neuf"),
          partnerSku: String(body.partnerSku || "").trim() || null,
          notes: String(body.notes || "").trim() || null,
          lastVerifiedAt: availability === "TO_CONFIRM" ? null : new Date(),
        },
      });
      await logAdminAction(admin.userId, "CREATE_PARTNER_OFFER", "PartnerOffer", offer.id, "Offre partenaire créée");
      return NextResponse.json(offer, { status: 201 });
    }

    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message === "UNAUTHORIZED" ? "Non autorisé" : "Impossible d'enregistrer." }, { status: error.message === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();
    const availability = String(body.availability || "");
    if (!body.id || !["AVAILABLE", "OUT_OF_STOCK", "TO_CONFIRM"].includes(availability)) {
      return NextResponse.json({ error: "Mise à jour invalide." }, { status: 400 });
    }
    const offer = await prisma.partnerOffer.update({
      where: { id: String(body.id) },
      data: { availability, lastVerifiedAt: availability === "TO_CONFIRM" ? null : new Date() },
    });
    await logAdminAction(admin.userId, "VERIFY_PARTNER_OFFER", "PartnerOffer", offer.id, availability);
    return NextResponse.json(offer);
  } catch (error: any) {
    return NextResponse.json({ error: error.message === "UNAUTHORIZED" ? "Non autorisé" : "Impossible de mettre à jour." }, { status: error.message === "UNAUTHORIZED" ? 401 : 500 });
  }
}
