import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminAuth();
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        sku: true,
        stock: true,
        lowStockAlert: true,
        price: true,
        category: { select: { name: true } },
        brand: { select: { name: true } },
        updatedAt: true,
      },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
    });

    const recentMovements = await prisma.stockMovement.findMany({
      include: {
        product: { select: { name: true, sku: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({ products, recentMovements });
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
    const { productId, type, quantity, reason } = body;

    if (!productId || !type || quantity === undefined) {
      return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    const qty = Math.abs(parseInt(quantity, 10));
    let newStock = product.stock;

    if (type === "IN") {
      newStock = product.stock + qty;
    } else if (type === "OUT") {
      newStock = Math.max(0, product.stock - qty);
    } else if (type === "ADJUSTMENT") {
      newStock = qty;
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: { stock: newStock },
    });

    // Record movement
    await prisma.stockMovement.create({
      data: {
        productId,
        type,
        quantity: qty,
        previousStock: product.stock,
        newStock,
        reason: reason || "Ajustement manuel par administrateur",
        createdBy: admin.name,
      },
    });

    // Update stock model
    await prisma.stock.upsert({
      where: { productId },
      update: { quantity: newStock, lastRestockedAt: type === "IN" ? new Date() : undefined },
      create: { productId, quantity: newStock },
    });

    await logAdminAction(
      admin.userId,
      "ADJUST_STOCK",
      "Product",
      productId,
      `Ajustement stock (${type}) de ${product.stock} à ${newStock}. Raison: ${reason || "N/A"}`
    );

    return NextResponse.json({ success: true, product: updated, newStock });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur ajustement stock" }, { status: 500 });
  }
}
