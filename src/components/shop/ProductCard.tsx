"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, MessageCircle, Check, Eye, ShieldCheck, Zap } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatFCFA, createProductWhatsAppUrl } from "@/lib/whatsapp";
import ProductImage from "@/components/ui/ProductImage";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    promoPrice?: number | null;
    isPromo?: boolean;
    isNew?: boolean;
    stock: number;
    condition: string;
    storage?: string | null;
    ram?: string | null;
    model?: string | null;
    color?: string | null;
    warranty: string;
    brand?: { name: string; slug: string } | null;
    category?: { name: string; slug: string } | null;
    images?: Array<{ url: string; altText?: string | null; isPrimary?: boolean }>;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  // Recherche de l'image principale explicite
  const primaryImg =
    product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const mainImage = primaryImg?.url || null;

  const currentPrice =
    product.promoPrice && product.promoPrice > 0 ? product.promoPrice : product.price;
  const hasPromo =
    product.promoPrice && product.promoPrice > 0 && product.promoPrice < product.price;
  const discountAmount = hasPromo ? product.price - (product.promoPrice || 0) : 0;
  const discountPercent = hasPromo
    ? Math.round((discountAmount / product.price) * 100)
    : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      promoPrice: product.promoPrice,
      image: mainImage || "",
      storage: product.storage,
      color: product.color,
      brandName: product.brand?.name,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const whatsappUrl = createProductWhatsAppUrl({
    productName: product.name,
    model: product.model,
    color: product.color,
    storage: product.storage,
    price: product.price,
    promoPrice: product.promoPrice,
    quantity: 1,
  });

  return (
    <div className="group relative flex flex-col justify-between rounded-3xl bg-white p-3.5 sm:p-4 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/80 hover:border-blue-500/40 hover:-translate-y-1">
      <div>
        {/* Top Visual Container */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100/60 p-2 mb-3.5 border border-slate-100 group-hover:bg-blue-50/20 transition">
          {/* Floating Badges */}
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 items-start">
            {hasPromo && (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-orange-600 text-white shadow-sm">
                <Zap className="h-3 w-3 fill-current" />
                <span>-{discountPercent}%</span>
              </span>
            )}
            {product.isNew && (
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-blue-600 text-white shadow-sm">
                Nouveau
              </span>
            )}
          </div>

          <div className="absolute top-2.5 right-2.5 z-10">
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold tracking-wide border shadow-sm ${
                product.condition === "Neuf"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-slate-900/80 text-white backdrop-blur-sm border-transparent"
              }`}
            >
              {product.condition}
            </span>
          </div>

          {/* Product Image Link */}
          <Link
            href={`/produit/${product.slug}`}
            className="block h-full w-full flex items-center justify-center p-2"
          >
            <ProductImage
              src={mainImage}
              alt={product.name}
              className="group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          </Link>
        </div>

        {/* Brand & Category row */}
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 mb-1.5 px-0.5">
          <span className="text-blue-600 uppercase tracking-wider">
            {product.brand?.name || "Original"}
          </span>
          <span className="text-slate-500 font-medium">
            {product.storage || product.category?.name}
          </span>
        </div>

        {/* Product Title */}
        <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 hover:text-blue-600 transition leading-snug">
          <Link href={`/produit/${product.slug}`}>{product.name}</Link>
        </h3>

        {/* Tech Details snippet */}
        <div className="mt-1.5 flex items-center space-x-2 text-[11px] text-slate-500">
          {product.ram && (
            <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[10px]">
              {product.ram} RAM
            </span>
          )}
          <span className="flex items-center space-x-1 text-slate-400 text-[10px]">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            <span>Garantie {product.warranty}</span>
          </span>
        </div>
      </div>

      {/* Card Footer: Price & Actions */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        {/* Price & Stock */}
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <span className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              {formatFCFA(currentPrice)}
            </span>
            {hasPromo && (
              <span className="block text-[11px] text-slate-400 line-through">
                {formatFCFA(product.price)}
              </span>
            )}
          </div>

          <div>
            {product.stock > 0 ? (
              <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>En stock ({product.stock})</span>
              </span>
            ) : (
              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200/60 px-2 py-0.5 rounded-full">
                Sur commande
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleAddToCart}
            className={`flex items-center justify-center space-x-1.5 py-2.5 px-2 rounded-xl text-xs font-bold transition shadow-sm ${
              added
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-white hover:bg-blue-600"
            }`}
            aria-label="Ajouter au panier"
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Ajouté !</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Panier</span>
              </>
            )}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center space-x-1.5 py-2.5 px-2 rounded-xl bg-[#25D366] text-white hover:bg-[#128C7E] text-xs font-bold transition shadow-sm"
            title="Commander directement sur WhatsApp"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
