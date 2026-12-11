// Verified product-specific catalogue images hosted on Cloudinary.
// Keep this mapping separate from database inventory so image fixes never
// overwrite prices, stock, product descriptions, or administrator changes.
export const PRODUCT_IMAGE_OVERRIDES: Record<string, string> = {
  "apple-adaptateur-usbc-20w": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797014018/apple-adaptateur-usbc-20w.jpg",
  "samsung-chargeur-45w-type-c": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797014024/samsung-chargeur-45w-type-c.png",
  "oraimo-freepods-4-anc": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797014028/oraimo-freepods-4-anc.jpg",
  "xiaomi-redmi-note-13-pro-5g": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797014033/xiaomi-redmi-note-13-pro-5g.png",
  "itel-s23-plus": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797014037/itel-s23-plus.webp",
  "infinix-note-40-pro": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797014041/infinix-note-40-pro.webp",
  "tecno-phantom-v-fold-5g": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797014043/tecno-phantom-v-fold-5g.png",
  "oraimo-titan-30000": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797017987/oraimo-titan-30000.jpg",
  "anker-powercore-20000": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797017991/anker-powercore-20000.jpg",
  "apple-iphone-15-pro-max": "https://res.cloudinary.com/mskd4bgl/image/upload/v1797017995/apple-iphone-15-pro-max.jpg",
};

export function withProductImageOverride<T extends {
  id?: string;
  slug?: string;
  name?: string;
  images?: Array<Record<string, any>>;
}>(product: T): T {
  const imageUrl = PRODUCT_IMAGE_OVERRIDES[String(product.slug || "")];
  if (!imageUrl) return product;
  return ({
    ...product,
    images: [{
      id: `verified-image-${product.slug}`,
      productId: product.id || null,
      url: imageUrl,
      altText: product.name || "Photo du produit",
      isPrimary: true,
      displayOrder: 0,
    }],
  } as T);
}
