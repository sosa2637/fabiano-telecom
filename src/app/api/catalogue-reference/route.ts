import { NextResponse } from "next/server";
import catalogue from "../../../../data/catalogue-reference-marche-cameroun.json";

export const dynamic = "force-static";

export async function GET() {
  const products = catalogue.products.map((item: any) => ({
    id: item.id,
    name: item.name,
    brand: { name: item.brand, slug: item.brand.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") },
    category: { name: catalogue.categories.find((category: any) => category.slug === item.category)?.name || item.category, slug: item.category },
    variant: item.variant,
    imageUrl: item.imageUrl || null,
    observedPrice: item.observedPrice ?? null,
    seller: item.seller,
    sourceUrl: item.sourceUrl || catalogue.sources.find((source: any) => source.id === item.source)?.url || null,
    brandUrl: item.brandUrl || null,
    videoSearchUrl: item.videoSearchUrl || null,
    referenceCode: item.referenceCode || null,
    observedListPrice: item.observedListPrice ?? null,
    observedAt: item.observedAt || null,
    note: item.note || null,
    condition: item.condition,
    availability: "À confirmer",
    marketReference: true,
  }));
  const categories = catalogue.categories.map((category: any) => ({
    id: category.slug,
    name: category.name,
    slug: category.slug,
    universe: category.universe,
    _count: { products: products.filter((product: any) => product.category.slug === category.slug).length },
  }));
  const brands = Array.from(new Set(products.map((product: any) => product.brand.name)))
    .sort()
    .map((name: any) => ({
      id: name,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }));

  return NextResponse.json({
    market: catalogue.market,
    focusArea: catalogue.focusArea,
    currency: catalogue.currency,
    products,
    categories,
    brands,
    sources: catalogue.sources,
    total: products.length,
  });
}