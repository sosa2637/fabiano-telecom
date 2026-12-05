import fs from "fs";
import path from "path";
import crypto from "crypto";

export interface UploadResult {
  url: string;
  publicId: string;
  originalName: string;
  mimeType: string;
  size: number;
}

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo

/**
 * Sauvegarde une image soit sur Cloudinary (si configuré), soit sur stockage local persistant.
 */
export async function saveImageFile(file: File): Promise<UploadResult> {
  // 1. Validation du type MIME
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error(
      `Format de fichier non supporté (${file.type}). Seuls les formats JPEG, PNG, WebP et AVIF sont acceptés.`
    );
  }

  // 2. Validation de la taille
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("L'image dépasse la taille maximale autorisée de 5 Mo.");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  // 3. Option Cloudinary si configuré
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    try {
      const timestamp = Math.round(new Date().getTime() / 1000);
      const folder = "fabiano-telecom/products";
      const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

      const formData = new FormData();
      formData.append("file", new Blob([buffer], { type: file.type }));
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", folder);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error?.message || "Échec upload Cloudinary");
      }

      const data = await res.json();
      return {
        url: data.secure_url,
        publicId: data.public_id,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
      };
    } catch (err: any) {
      console.warn("Échec upload Cloudinary:", err.message);
      if (process.env.VERCEL === "1") {
        throw new Error("Le stockage Cloudinary est indisponible. Vérifiez CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET avant de réessayer.");
      }
    }
  }

  // Vercel utilise un système de fichiers éphémère : ne jamais y enregistrer une image localement.
  if (process.env.VERCEL === "1") {
    throw new Error("Le téléversement en production nécessite la configuration de Cloudinary (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).");
  }

  // 4. Stockage local pour le développement uniquement dans public/uploads/products/
  const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const ext = path.extname(file.name) || ".jpg";
  const safeHash = crypto.randomBytes(12).toString("hex");
  const fileName = `fabiano_${Date.now()}_${safeHash}${ext.toLowerCase()}`;
  const filePath = path.join(uploadDir, fileName);

  fs.writeFileSync(filePath, buffer);

  const url = `/uploads/products/${fileName}`;
  return {
    url,
    publicId: fileName,
    originalName: file.name,
    mimeType: file.type,
    size: file.size,
  };
}

/**
 * Supprime une image soit de Cloudinary soit du disque local.
 */
export async function deleteImageFile(publicIdOrUrl: string): Promise<boolean> {
  if (!publicIdOrUrl) return false;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  // Si c'est une image Cloudinary
  if (
    publicIdOrUrl.includes("cloudinary.com") ||
    (publicIdOrUrl.startsWith("fabiano-telecom/") && cloudName && apiKey && apiSecret)
  ) {
    try {
      const publicId = publicIdOrUrl.includes("cloudinary.com")
        ? publicIdOrUrl.split("/upload/")[1]?.replace(/^v\d+\//, "").replace(/\.[^/.]+$/, "")
        : publicIdOrUrl;

      if (publicId && cloudName && apiKey && apiSecret) {
        const timestamp = Math.round(new Date().getTime() / 1000);
        const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
        const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

        const formData = new FormData();
        formData.append("public_id", publicId);
        formData.append("api_key", apiKey);
        formData.append("timestamp", String(timestamp));
        formData.append("signature", signature);

        await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
          method: "POST",
          body: formData,
        });
        return true;
      }
    } catch (err) {
      console.error("Erreur suppression image Cloudinary:", err);
    }
  }

  // Si c'est un fichier local dans /uploads/products/
  if (publicIdOrUrl.startsWith("/uploads/products/")) {
    try {
      const fileName = path.basename(publicIdOrUrl);
      const filePath = path.join(process.cwd(), "public", "uploads", "products", fileName);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
    } catch (err) {
      console.error("Erreur suppression image locale:", err);
    }
  }

  return false;
}
