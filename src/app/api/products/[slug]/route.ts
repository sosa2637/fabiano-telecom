import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withProductImageOverride } from "@/lib/product-image-overrides";

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const slug = params.slug;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        brand: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
        },
        variants: true,
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product || !product.isActive) {
      return NextResponse.json(
        { error: "Produit non trouvé ou indisponible." },
        { status: 404 }
      );
    }

    // Similar products
    const similarProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      include: {
        category: true,
        brand: true,
        images: {
          orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
          take: 1,
        },
      },
      take: 4,
    });

    return NextResponse.json({
      product: withProductImageOverride(product),
      similarProducts: similarProducts.map(withProductImageOverride),
    });
  } catch (error) {
    console.error("Product GET error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération du produit." },
      { status: 500 }
    );
  }
}
