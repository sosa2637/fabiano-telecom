import React from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetailClient from "@/components/shop/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: { brand: true, category: true },
  });

  if (!product) return { title: "Produit non trouvé | Fabiano Telecom" };

  return {
    title: `${product.name} - Prix au Cameroun (FCFA) | Fabiano Telecom`,
    description: `${product.name} chez Fabiano Telecom. Contactez la boutique pour confirmer la disponibilité et les caractéristiques avant commande.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      category: true,
      brand: true,
      images: { orderBy: { displayOrder: "asc" } },
      variants: true,
      reviews: { where: { isApproved: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!product || !product.isActive) {
    notFound();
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
      images: { orderBy: { displayOrder: "asc" }, take: 1 },
    },
    take: 4,
  });

  const imageInventory = await prisma.product.findMany({
    where: { isActive: true },
    select: { images: { select: { url: true } } },
  });
  const imageUsage = new Map<string, number>();
  imageInventory.forEach((item) => item.images.forEach((image) => {
    imageUsage.set(image.url, (imageUsage.get(image.url) || 0) + 1);
  }));
  const cleanImages = (item: any) => ({
    ...item,
    images: item.images.filter((image: any) =>
      !image.url.includes("/images/boutique-fabiano.jpg") && imageUsage.get(image.url) === 1
    ),
  });

  return (
    <ProductDetailClient
      product={cleanImages(product)}
      similarProducts={similarProducts.map(cleanImages)}
    />
  );
}
