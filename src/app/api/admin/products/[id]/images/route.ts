import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminRole, logAdminAction } from "@/lib/auth";
import { deleteImageFile } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const body = await req.json();
    const { url, isPrimary, displayOrder, publicId, altText } = body || {};

    if (typeof url !== "string" || url.length > 2048 || !/^(https:\/\/|\/uploads\/products\/)/.test(url)) {
      return NextResponse.json({ error: "URL d'image invalide." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true },
    });
    if (!product) return NextResponse.json({ error: "Produit non trouvé." }, { status: 404 });

    const shouldBePrimary = Boolean(isPrimary) || product.images.length === 0;
    const newImage = await prisma.$transaction(async (tx) => {
      if (shouldBePrimary) {
        await tx.productImage.updateMany({
          where: { productId: params.id },
          data: { isPrimary: false },
        });
      }
      return tx.productImage.create({
        data: {
          productId: params.id,
          url,
          publicId: typeof publicId === "string" ? publicId.slice(0, 500) : null,
          altText: typeof altText === "string" ? altText.slice(0, 200) : product.name,
          isPrimary: shouldBePrimary,
          displayOrder: Number.isSafeInteger(displayOrder) && displayOrder >= 0
            ? displayOrder
            : product.images.length,
        },
      });
    });

    await logAdminAction(admin.userId, "ADD_PRODUCT_IMAGE", "ProductImage", newImage.id,
      `Ajout d'une photo pour le produit ${product.name}`);
    return NextResponse.json(newImage, { status: 201 });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    if (error.message === "FORBIDDEN") return NextResponse.json({ error: "Accès réservé à la gestion des produits et des stocks." }, { status: 403 });
    console.error("Add product image error:", error);
    return NextResponse.json({ error: "Erreur lors de l'ajout de la photo." }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const body = await req.json();
    const images = body?.images;
    if (!Array.isArray(images) || images.length > 20) {
      return NextResponse.json({ error: "Format de galerie invalide." }, { status: 400 });
    }

    const ids = images.map((img: any) => img?.id).filter((id: unknown) => typeof id === "string");
    if (ids.length !== images.length) {
      return NextResponse.json({ error: "Chaque image doit posséder un identifiant valide." }, { status: 400 });
    }
    if (new Set(ids).size !== ids.length) {
      return NextResponse.json({ error: "La galerie contient des images dupliquées." }, { status: 400 });
    }

    const ownedCount = ids.length
      ? await prisma.productImage.count({ where: { productId: params.id, id: { in: ids } } })
      : 0;
    if (ownedCount !== ids.length) {
      return NextResponse.json({ error: "Une image ne correspond pas à ce produit." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: params.id }, select: { id: true } });
    if (!product) return NextResponse.json({ error: "Produit non trouvé." }, { status: 404 });

    const primaryIndex = images.findIndex((img: any) => Boolean(img?.isPrimary));
    const normalized = images.map((img: any, index: number) => ({
      id: img.id,
      isPrimary: primaryIndex === -1 ? index === 0 : index === primaryIndex,
      displayOrder: Number.isSafeInteger(img.displayOrder) && img.displayOrder >= 0
        ? img.displayOrder
        : index,
    }));

    await prisma.$transaction(async (tx) => {
      await tx.productImage.updateMany({
        where: { productId: params.id },
        data: { isPrimary: false },
      });
      for (const img of normalized) {
        const updated = await tx.productImage.updateMany({
          where: { id: img.id, productId: params.id },
          data: { isPrimary: img.isPrimary, displayOrder: img.displayOrder },
        });
        if (updated.count !== 1) throw new Error("IMAGE_SCOPE_MISMATCH");
      }
    });

    const updatedImages = await prisma.productImage.findMany({
      where: { productId: params.id },
      orderBy: { displayOrder: "asc" },
    });
    return NextResponse.json(updatedImages);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    if (error.message === "FORBIDDEN") return NextResponse.json({ error: "Accès réservé à la gestion des produits et des stocks." }, { status: 403 });
    if (error.message === "IMAGE_SCOPE_MISMATCH") {
      return NextResponse.json({ error: "Une image ne correspond pas à ce produit." }, { status: 400 });
    }
    console.error("Update product images error:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour des photos." }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const { searchParams } = new URL(req.url);
    const imageId = searchParams.get("imageId");
    if (!imageId) return NextResponse.json({ error: "Identifiant imageId requis." }, { status: 400 });

    const image = await prisma.productImage.findFirst({
      where: { id: imageId, productId: params.id },
    });
    if (!image) return NextResponse.json({ error: "Image introuvable pour ce produit." }, { status: 404 });

    const remainingImages = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { id: imageId, productId: params.id } });
      let remaining = await tx.productImage.findMany({
        where: { productId: params.id },
        orderBy: { displayOrder: "asc" },
      });
      if (image.isPrimary && remaining[0]) {
        await tx.productImage.update({
          where: { id: remaining[0].id },
          data: { isPrimary: true },
        });
        remaining = await tx.productImage.findMany({
          where: { productId: params.id },
          orderBy: { displayOrder: "asc" },
        });
      }
      return remaining;
    });

    if (image.publicId || image.url.startsWith("/uploads/")) {
      await deleteImageFile(image.publicId || image.url);
    }

    await logAdminAction(admin.userId, "DELETE_PRODUCT_IMAGE", "ProductImage", imageId,
      `Suppression de la photo ${imageId} du produit id ${params.id}`);
    return NextResponse.json({ success: true, images: remainingImages });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    if (error.message === "FORBIDDEN") return NextResponse.json({ error: "Accès réservé à la gestion des produits et des stocks." }, { status: 403 });
    console.error("Delete product image error:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression de la photo." }, { status: 500 });
  }
}
