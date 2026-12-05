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
    description: `Achetez ${product.name} authentique à Yaoundé (Avenue Kennedy). ${product.shortDesc || product.description.slice(0, 150)}. Retrait boutique ou livraison Cameroun.`,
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

  return (
    <ProductDetailClient
      product={product}
      similarProducts={similarProducts}
    />
  );
}
