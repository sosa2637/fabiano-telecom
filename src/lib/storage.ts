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

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

function detectImageMimeType(buffer: Buffer): string | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "image/png";
  }
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return "image/webp";
  }
  if (buffer.length >= 6) {
    const signature = buffer.toString("ascii", 0, 6);
    if (signature === "GIF87a" || signature === "GIF89a") return "image/gif";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 4, 8) === "ftyp" &&
    ["avif", "avis"].includes(buffer.toString("ascii", 8, 12))
  ) {
    return "image/avif";
  }
  return null;
}

/**
 * Sauvegarde une image sur Cloudinary ou, en développement uniquement, sur disque.
 * Le type réel est déterminé à partir de la signature binaire, jamais du nom ou du MIME déclaré.
 */
export async function saveImageFile(file: File): Promise<UploadResult> {
  if (!file || file.size <= 0 || file.size > MAX_FILE_SIZE) {
    throw new Error("L'image doit avoir une taille comprise entre 1 octet et 5 Mo.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const mimeType = detectImageMimeType(buffer);
  if (!mimeType) {
    throw new Error("Fichier refusé : le contenu n'est pas une image JPEG, PNG, WebP, AVIF ou GIF valide.");
  }
  if (file.type && file.type !== mimeType) {
    throw new Error("Le type de fichier déclaré ne correspond pas au contenu réel de l'image.");
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    try {
      const timestamp = Math.round(Date.now() / 1000);
      const folder = "fabiano-telecom/products";
      const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

      const formData = new FormData();
      formData.append("file", new Blob([buffer], { type: mimeType }));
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
      if (!data.secure_url || !data.public_id) throw new Error("Réponse Cloudinary invalide.");
      return {
        url: data.secure_url,
        publicId: data.public_id,
        originalName: file.name,
        mimeType,
        size: file.size,
      };
    } catch (error) {
      console.warn("Échec upload Cloudinary:", error instanceof Error ? error.message : error);
      if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
        throw new Error("Le stockage Cloudinary est indisponible. Vérifiez sa configuration avant de réessayer.");
      }
    }
  }

  if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
    throw new Error("Le téléversement nécessite Cloudinary configuré. Aucun stockage local n'est utilisé en production.");
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  const safeHash = crypto.randomBytes(12).toString("hex");
  const fileName = `fabiano_${Date.now()}_${safeHash}${EXTENSIONS[mimeType]}`;
  fs.writeFileSync(path.join(uploadDir, fileName), buffer);

  return {
    url: `/uploads/products/${fileName}`,
    publicId: fileName,
    originalName: file.name,
    mimeType,
    size: file.size,
  };
}

/** Supprime une image Cloudinary ou un fichier local de développement. */
export async function deleteImageFile(publicIdOrUrl: string): Promise<boolean> {
  if (!publicIdOrUrl) return false;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (
    publicIdOrUrl.includes("cloudinary.com") ||
    (publicIdOrUrl.startsWith("fabiano-telecom/") && cloudName && apiKey && apiSecret)
  ) {
    if (!cloudName || !apiKey || !apiSecret) return false;
    try {
      const publicId = publicIdOrUrl.includes("cloudinary.com")
        ? publicIdOrUrl.split("/upload/")[1]?.replace(/^v\d+\//, "").replace(/\.[^/.]+$/, "")
        : publicIdOrUrl;
      if (!publicId) return false;

      const timestamp = Math.round(Date.now() / 1000);
      const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
      const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");
      const formData = new FormData();
      formData.append("public_id", publicId);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) return false;
      const result = await response.json().catch(() => null);
      return result?.result === "ok" || result?.result === "not found";
    } catch (error) {
      console.error("Erreur suppression image Cloudinary:", error);
      return false;
    }
  }

  // Le publicId local historique est le nom de fichier seul ; l'URL peut aussi être fournie.
  const fileName = publicIdOrUrl.startsWith("/uploads/products/")
    ? path.basename(publicIdOrUrl)
    : publicIdOrUrl;
  if (
    process.env.VERCEL === "1" ||
    process.env.NODE_ENV === "production" ||
    !/^fabiano_[A-Za-z0-9_-]+\.(jpg|png|webp|avif|gif)$/.test(fileName)
  ) {
    return false;
  }

  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    const filePath = path.join(uploadDir, fileName);
    if (!filePath.startsWith(uploadDir + path.sep) || !fs.existsSync(filePath)) return false;
    fs.unlinkSync(filePath);
    return true;
  } catch (error) {
    console.error("Erreur suppression image locale:", error);
    return false;
  }
}
