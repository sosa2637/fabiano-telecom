import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import catalogue from "../../../../../../data/catalogue-reference-marche-cameroun.json";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const admin = await requireAdminAuth();
    let created = 0;
    let skipped = 0;

    for (const item of catalogue.products as any[]) {
      const sku = `REF-${item.id.toUpperCase()}`.slice(0, 90);
      const existing = await prisma.product.findUnique({ where: { sku } });
      if (existing) {
        skipped += 1;
        continue;
      }

      const categoryData = catalogue.categories.find((entry: any) => entry.slug === item.category);
      const category = await prisma.category.upsert({
        where: { slug: item.category },
        update: {},
        create: {
          name: categoryData?.name || item.category,
          slug: item.category,
          description: `Catégorie ${categoryData?.universe || "Produits"} du catalogue Fabiano Telecom.`,
        },
      });

      const brandSlug = slugify(item.brand);
      const brand = await prisma.brand.upsert({
        where: { slug: brandSlug },
        update: {},
        create: { name: item.brand, slug: brandSlug },
      });

      const product = await prisma.product.create({
        data: {
          name: item.name,
          slug: `${slugify(item.name)}-${item.id.slice(-8)}`,
          sku,
          description: [item.name, item.variant, item.note].filter(Boolean).join(" — "),
          shortDesc: item.variant || null,
          price: Number(item.observedPrice || 0),
          categoryId: category.id,
          brandId: brand.id,
          model: item.variant || null,
          condition: String(item.condition || "").toLowerCase().includes("reconditionné")
            ? "Reconditionné"
            : String(item.condition || "").toLowerCase().includes("confirmer")
              ? "À confirmer"
              : "Neuf",
          warranty: "À confirmer",
          stock: 0,
          isActive: true,
          images: item.imageUrl ? {
            create: {
              url: item.imageUrl,
              altText: item.name,
              isPrimary: true,
              displayOrder: 0,
            },
          } : undefined,
          stocks: { create: { quantity: 0, alertThreshold: 3 } },
        },
      });
      created += 1;
      await logAdminAction(admin.userId, "IMPORT_MARKET_REFERENCE", "Product", product.id, `Import catalogue : ${item.name}`);
    }

    return NextResponse.json({ success: true, created, skipped, total: catalogue.products.length });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    console.error("Market catalogue import error:", error);
    return NextResponse.json({ error: "Impossible d'importer le catalogue de référence." }, { status: 500 });
  }
}