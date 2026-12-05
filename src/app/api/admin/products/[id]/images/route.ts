import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth, logAdminAction } from "@/lib/auth";
import { deleteImageFile } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Ajouter une photo à un produit
 */
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();
    const { url, isPrimary, displayOrder, publicId, altText } = body;

    if (!url) {
      return NextResponse.json({ error: "L'URL de l'image est requise." }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    const shouldBePrimary = isPrimary || product.images.length === 0;

    // Si cette image devient la principale, désactiver les autres
    if (shouldBePrimary) {
      await prisma.productImage.updateMany({
        where: { productId: params.id },
        data: { isPrimary: false },
      });
    }

    const nextOrder =
      displayOrder !== undefined ? displayOrder : product.images.length;

    const newImage = await prisma.productImage.create({
      data: {
        productId: params.id,
        url,
        publicId: publicId || null,
        altText: altText || product.name,
        isPrimary: shouldBePrimary,
        displayOrder: nextOrder,
      },
    });

    await logAdminAction(
      admin.userId,
      "ADD_PRODUCT_IMAGE",
      "ProductImage",
      newImage.id,
      `Ajout d'une photo pour le produit ${product.name}`
    );

    return NextResponse.json(newImage);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    console.error("Add product image error:", error);
    return NextResponse.json({ error: "Erreur lors de l'ajout de la photo." }, { status: 500 });
  }
}

/**
 * Réorganiser les images ou modifier le statut principale
 */
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdminAuth();
    const body = await req.json();
    const { images } = body; // Array of { id: string, isPrimary: boolean, displayOrder: number }

    if (!Array.isArray(images)) {
      return NextResponse.json({ error: "Format invalide." }, { status: 400 });
    }

    // Mettre à jour chaque image
    for (const img of images) {
      if (img.id) {
        await prisma.productImage.update({
          where: { id: img.id },
          data: {
            isPrimary: Boolean(img.isPrimary),
            displayOrder: typeof img.displayOrder === "number" ? img.displayOrder : 0,
          },
        });
      }
    }

    const updatedImages = await prisma.productImage.findMany({
      where: { productId: params.id },
      orderBy: { displayOrder: "asc" },
    });

    return NextResponse.json(updatedImages);
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    console.error("Update product images error:", error);
    return NextResponse.json({ error: "Erreur lors de la mise à jour des photos." }, { status: 500 });
  }
}

/**
 * Supprimer une photo individuellement
 */
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdminAuth();
    const { searchParams } = new URL(req.url);
    const imageId = searchParams.get("imageId");

    if (!imageId) {
      return NextResponse.json({ error: "Identifiant imageId requis." }, { status: 400 });
    }

    const image = await prisma.productImage.findUnique({
      where: { id: imageId },
    });

    if (!image) {
      return NextResponse.json({ error: "Image introuvable" }, { status: 404 });
    }

    // Supprimer le fichier physique ou distant si publicId / url locale
    if (image.publicId || image.url.startsWith("/uploads/")) {
      await deleteImageFile(image.publicId || image.url);
    }

    const wasPrimary = image.isPrimary;

    // Supprimer l'enregistrement en base
    await prisma.productImage.delete({
      where: { id: imageId },
    });

    // Si l'image supprimée était l'image principale, désigner automatiquement la première image restante
    if (wasPrimary) {
      const remainingImage = await prisma.productImage.findFirst({
        where: { productId: params.id },
        orderBy: { displayOrder: "asc" },
      });

      if (remainingImage) {
        await prisma.productImage.update({
          where: { id: remainingImage.id },
          data: { isPrimary: true },
        });
      }
    }

    await logAdminAction(
      admin.userId,
      "DELETE_PRODUCT_IMAGE",
      "ProductImage",
      imageId,
      `Suppression de la photo ${imageId} du produit id ${params.id}`
    );

    const remainingImages = await prisma.productImage.findMany({
      where: { productId: params.id },
      orderBy: { displayOrder: "asc" },
    });

    return NextResponse.json({
      success: true,
      images: remainingImages,
    });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    console.error("Delete product image error:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression de la photo." }, { status: 500 });
  }
}
