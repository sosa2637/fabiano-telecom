import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminRole, logAdminAction } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");
    const brandId = searchParams.get("brandId");

    const where: any = {};
    if (categoryId) where.categoryId = categoryId;
    if (brandId) where.brandId = brandId;
    if (search && search.trim() !== "") {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { sku: { contains: q } },
        { model: { contains: q } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        brand: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé à la gestion des produits et des stocks." }, { status: 403 });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const body = await req.json();

    const {
      name,
      sku,
      price,
      promoPrice,
      isPromo,
      isFeatured,
      isNew,
      categoryId,
      brandId,
      description,
      shortDesc,
      condition,
      warranty,
      stock,
      storage,
      ram,
      color,
      model,
      imageUrl,
      images,
    } = body;

    if (!name || !price || !categoryId || !brandId) {
      return NextResponse.json(
        { error: "Veuillez remplir les champs obligatoires (nom, prix, catégorie, marque)." },
        { status: 400 }
      );
    }

    const slug = slugify(name) + "-" + Math.floor(100 + Math.random() * 900);
    const generatedSku = sku || "FAB-" + Math.floor(10000 + Math.random() * 90000);

    // Formatage des images
    let imagesCreateData = undefined;
    if (Array.isArray(images) && images.length > 0) {
      let hasPrimary = images.some((img: any) => img.isPrimary);
      imagesCreateData = images.map((img: any, idx: number) => ({
        url: img.url,
        publicId: img.publicId || null,
        altText: img.altText || name,
        isPrimary: hasPrimary ? Boolean(img.isPrimary) : idx === 0,
        displayOrder: typeof img.displayOrder === "number" ? img.displayOrder : idx,
      }));
    } else if (imageUrl) {
      imagesCreateData = [
        {
          url: imageUrl,
          isPrimary: true,
          displayOrder: 0,
          altText: name,
        },
      ];
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        sku: generatedSku,
        price: parseFloat(price),
        promoPrice: promoPrice ? parseFloat(promoPrice) : null,
        isPromo: Boolean(isPromo),
        isFeatured: Boolean(isFeatured),
        isNew: Boolean(isNew),
        categoryId,
        brandId,
        description: description || name,
        shortDesc: shortDesc || null,
        condition: condition || "Neuf",
        warranty: warranty || "1 an",
        stock: parseInt(stock || "0", 10),
        storage: storage || null,
        ram: ram || null,
        color: color || null,
        model: model || null,
        images: imagesCreateData ? { create: imagesCreateData } : undefined,
        stocks: {
          create: {
            quantity: parseInt(stock || "0", 10),
            alertThreshold: 3,
          },
        },
      },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        category: true,
        brand: true,
      },
    });

    await logAdminAction(admin.userId, "CREATE_PRODUCT", "Product", product.id, `Création du produit ${product.name}`);

    return NextResponse.json(product);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé à la gestion des produits et des stocks." }, { status: 403 });
    }
    console.error("Create product error:", error);
    return NextResponse.json({ error: "Impossible de créer le produit." }, { status: 500 });
  }
}
