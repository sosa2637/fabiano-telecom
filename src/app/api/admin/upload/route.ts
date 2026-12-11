import { NextResponse } from "next/server";
import { requireAdminRole, logAdminAction } from "@/lib/auth";
import { saveImageFile, deleteImageFile } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Aucun fichier fourni." }, { status: 400 });
    }

    const result = await saveImageFile(file);

    await logAdminAction(
      admin.userId,
      "UPLOAD_IMAGE",
      "Media",
      result.publicId,
      `Téléversement d'image : ${result.originalName} (${result.url})`
    );

    return NextResponse.json({
      success: true,
      url: result.url,
      publicId: result.publicId,
      fileName: result.originalName,
    });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé à la gestion des produits et des médias." }, { status: 403 });
    }
    console.error("Upload route error:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors du téléversement de l'image." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await requireAdminRole(["SUPER_ADMIN", "STOCK_MANAGER"]);
    const body = await req.json();
    const { url, publicId } = body;

    if (!url && !publicId) {
      return NextResponse.json({ error: "Identifiant d'image manquant." }, { status: 400 });
    }

    const deleted = await deleteImageFile(publicId || url);

    await logAdminAction(
      admin.userId,
      "DELETE_IMAGE",
      "Media",
      publicId || url,
      `Suppression d'image média : ${url || publicId}`
    );

    return NextResponse.json({ success: deleted });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Accès réservé à la gestion des produits et des médias." }, { status: 403 });
    }
    console.error("Delete media error:", error);
    return NextResponse.json({ error: "Erreur lors de la suppression." }, { status: 500 });
  }
}
