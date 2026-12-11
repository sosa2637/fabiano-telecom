import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminRole, logAdminAction } from "@/lib/auth";
import { deleteImageFile } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const body = await req.json();

    const {
      name,
      price,
      promoPrice,
      isPromo,
      isFeatured,
      isNew,
      isActive,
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
      images,
    } = body;

    const existing = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    // Refuser toute référence à une image appartenant à un autre produit
    // avant de modifier le produit ou sa galerie.
    if (Array.isArray(images)) {
      const incomingIds = images
        .filter((img: any) => img && typeof img.id === "string")
        .map((img: any) => img.id);
      if (new Set(incomingIds).size !== incomingIds.length) {
        return NextResponse.json({ error: "La galerie contient des images dupliquées." }, { status: 400 });
      }
      if (incomingIds.length) {
        const ownedCount = await prisma.productImage.count({
          where: { productId: params.id, id: { in: incomingIds } },
        });
        if (ownedCount !== incomingIds.length) {
          return NextResponse.json({ error: "Une image ne correspond pas à ce produit." }, { status: 400 });
        }
      }
    }

    const updated = await prisma.product.update({
      where: { id: params.id },
      data: {
        name: name !== undefined ? name : existing.name,
        price: price !== undefined ? parseFloat(price) : existing.price,
        promoPrice: promoPrice !== undefined ? (promoPrice ? parseFloat(promoPrice) : null) : existing.promoPrice,
        isPromo: isPromo !== undefined ? Boolean(isPromo) : existing.isPromo,
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : existing.isFeatured,
        isNew: isNew !== undefined ? Boolean(isNew) : existing.isNew,
        isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
        categoryId: categoryId || existing.categoryId,
        brandId: brandId || existing.brandId,
        description: description !== undefined ? description : existing.description,
        shortDesc: shortDesc !== undefined ? shortDesc : existing.shortDesc,
        condition: condition !== undefined ? condition : existing.condition,
        warranty: warranty !== undefined ? warranty : existing.warranty,
        stock: stock !== undefined ? parseInt(stock, 10) : existing.stock,
        storage: storage !== undefined ? storage : existing.storage,
        ram: ram !== undefined ? ram : existing.ram,
        color: color !== undefined ? color : existing.color,
        model: model !== undefined ? model : existing.model,
      },
    });

    // Gestion de la galerie d'images
    if (Array.isArray(images)) {
      const incomingIds = images.filter((img: any) => img.id).map((img: any) => img.id);

      // 1. Supprimer les images qui ne sont plus dans la liste
      const toDelete = await prisma.productImage.findMany({
        where: {
          productId: params.id,
          id: { notIn: incomingIds },
        },
      });

      for (const img of toDelete) {
        if (img.publicId || img.url.startsWith("/uploads/")) {
          await deleteImageFile(img.publicId || img.url);
        }
        await prisma.productImage.delete({ where: { id: img.id } });
      }

      // 2. Vérifier s'il y a une image principale définie
      let hasPrimary = images.some((img: any) => img.isPrimary);

      // 3. Mettre à jour les existantes et insérer les nouvelles
      for (let idx = 0; idx < images.length; idx++) {
        const img = images[idx];
        const isPrim = hasPrimary ? Boolean(img.isPrimary) : idx === 0;
        const order = typeof img.displayOrder === "number" ? img.displayOrder : idx;

        if (img.id) {
          const imageUpdate = await prisma.productImage.updateMany({
            where: { id: img.id, productId: params.id },
            data: {
              url: img.url,
              isPrimary: isPrim,
              displayOrder: order,
              altText: img.altText || updated.name,
            },
          });
          if (imageUpdate.count !== 1) {
            throw new Error("IMAGE_SCOPE_MISMATCH");
          }
        } else if (img.url) {
          await prisma.productImage.create({
            data: {
              productId: params.id,
              url: img.url,
              publicId: img.publicId || null,
              isPrimary: isPrim,
              displayOrder: order,
              altText: img.altText || updated.name,
            },
          });
        }
      }
    }

    const finalProduct = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        images: { orderBy: { displayOrder: "asc" } },
        category: true,
        brand: true,
      },
    });

    await logAdminAction(
      admin.userId,
      "UPDATE_PRODUCT",
      "Product",
      params.id,
      `Mise à jour complète du produit ${updated.name}`
    );

    return NextResponse.json(finalProduct);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé à la gestion des produits et des stocks." }, { status: 403 });
    }
    if (error.message === "IMAGE_SCOPE_MISMATCH") {
      return NextResponse.json({ error: "Une image ne correspond pas à ce produit." }, { status: 400 });
    }
    console.error("Update product error:", error);
    return NextResponse.json({ error: "Erreur modification produit" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);

    // Nettoyer les fichiers médias physiques associés
    const productImages = await prisma.productImage.findMany({
      where: { productId: params.id },
    });

    for (const img of productImages) {
      if (img.publicId || img.url.startsWith("/uploads/")) {
        await deleteImageFile(img.publicId || img.url);
      }
    }

    await prisma.product.delete({
      where: { id: params.id },
    });

    await logAdminAction(
      admin.userId,
      "DELETE_PRODUCT",
      "Product",
      params.id,
      `Suppression définitive du produit id ${params.id}`
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé à la gestion des produits et des stocks." }, { status: 403 });
    }
    console.error("Delete product error:", error);
    return NextResponse.json({ error: "Erreur suppression produit" }, { status: 500 });
  }
}
