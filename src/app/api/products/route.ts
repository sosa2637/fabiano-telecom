import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const brand = searchParams.get("brand");
    const search = searchParams.get("search");
    const condition = searchParams.get("condition");
    const isPromo = searchParams.get("isPromo");
    const isFeatured = searchParams.get("isFeatured");
    const isNew = searchParams.get("isNew");
    const inStock = searchParams.get("inStock");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "featured";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "24", 10);

    const where: any = {
      isActive: true,
    };

    if (category) {
      where.category = { slug: category };
    }

    if (brand) {
      where.brand = { slug: brand };
    }

    if (condition) {
      where.condition = condition;
    }

    if (isPromo === "true") {
      where.isPromo = true;
    }

    if (isFeatured === "true") {
      where.isFeatured = true;
    }

    if (isNew === "true") {
      where.isNew = true;
    }

    if (inStock === "true") {
      where.stock = { gt: 0 };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (search && search.trim() !== "") {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { model: { contains: q } },
        { sku: { contains: q } },
        { description: { contains: q } },
      ];
    }

    let orderBy: any = { createdAt: "desc" };
    if (sort === "price_asc") {
      orderBy = { price: "asc" };
    } else if (sort === "price_desc") {
      orderBy = { price: "desc" };
    } else if (sort === "newest") {
      orderBy = { createdAt: "desc" };
    } else if (sort === "featured") {
      orderBy = [{ isFeatured: "desc" }, { createdAt: "desc" }];
    }

    const [total, products, imageInventory] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          images: {
            orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
            take: 3,
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.findMany({
        where: { isActive: true },
        select: { images: { select: { url: true } } },
      }),
    ]);

    // Hide reused stock photos and generic shop banners until each product has
    // its own verified photo. This is presentation-only: no database rows are changed.
    const imageUsage = new Map<string, number>();
    imageInventory.forEach((item) => item.images.forEach((image) => {
      imageUsage.set(image.url, (imageUsage.get(image.url) || 0) + 1);
    }));
    const cleanedProducts = products.map((product) => ({
      ...product,
      images: product.images.filter((image) => {
        const isGenericPlaceholder = image.url.includes("/images/boutique-fabiano.jpg");
        return !isGenericPlaceholder && imageUsage.get(image.url) === 1;
      }),
      catalogReviewRequired: true,
    }));

    return NextResponse.json({
      products: cleanedProducts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Products GET error:", error);
    return NextResponse.json(
      { error: "Impossible de récupérer les produits." },
      { status: 500 }
    );
  }
}
