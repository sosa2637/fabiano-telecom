import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminAuth();
    const promos = await prisma.promoCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(promos);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();
    const { code, description, discountType, discountValue, minSpend, maxUsage } = body;

    if (!code || !discountValue) {
      return NextResponse.json({ error: "Code et valeur requis" }, { status: 400 });
    }

    const promo = await prisma.promoCode.create({
      data: {
        code: code.toUpperCase().trim(),
        description: description || null,
        discountType: discountType || "PERCENTAGE",
        discountValue: parseFloat(discountValue),
        minSpend: minSpend ? parseFloat(minSpend) : 0,
        maxUsage: maxUsage ? parseInt(maxUsage, 10) : null,
        isActive: true,
      },
    });

    await logAdminAction(admin.userId, "CREATE_PROMO", "PromoCode", promo.id, `Code promo ${promo.code}`);

    return NextResponse.json(promo);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Impossible de créer le code promo (vérifiez l'unicité)" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await requireAdminAuth();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 });

    await prisma.promoCode.delete({ where: { id } });
    await logAdminAction(admin.userId, "DELETE_PROMO", "PromoCode", id, `Suppression code promo id ${id}`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur suppression" }, { status: 500 });
  }
}
