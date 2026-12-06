"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag, MessageCircle, Check, ArrowUpRight, ImageOff } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatFCFA, createProductWhatsAppUrl } from "@/lib/whatsapp";
import ProductImage from "@/components/ui/ProductImage";

interface ProductCardProps {
  product: {
    id: string; name: string; slug: string; price: number; promoPrice?: number | null;
    isPromo?: boolean; isNew?: boolean; stock: number; condition: string;
    storage?: string | null; ram?: string | null; model?: string | null; color?: string | null;
    warranty: string; catalogReviewRequired?: boolean; brand?: { name: string; slug: string } | null;
    category?: { name: string; slug: string } | null;
    images?: Array<{ url: string; altText?: string | null; isPrimary?: boolean }>;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const primaryImg = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const mainImage = primaryImg?.url || null;
  const currentPrice = product.promoPrice && product.promoPrice > 0 ? product.promoPrice : product.price;
  const hasPromo = !!(product.promoPrice && product.promoPrice > 0 && product.promoPrice < product.price);
  const discountPercent = hasPromo ? Math.round(((product.price - (product.promoPrice || 0)) / product.price) * 100) : 0;
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({ id: product.id, productId: product.id, name: product.name, slug: product.slug,
      price: product.price, promoPrice: product.promoPrice, image: mainImage || "",
      storage: product.storage, color: product.color, brandName: product.brand?.name });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };
  const whatsappUrl = createProductWhatsAppUrl({ productName: product.name, model: product.model,
    color: product.color, storage: product.storage, price: product.price, promoPrice: product.promoPrice, quantity: 1 });

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_22px_55px_rgba(16,24,40,.12)]">
      <div className="relative m-2.5 overflow-hidden rounded-[19px] bg-gradient-to-br from-[#f7f8fa] to-[#edf1f7]">
        <div className="relative aspect-[1/1.08] w-full p-5 sm:p-6">
          <div className="absolute left-3 top-3 z-10 flex flex-col gap-1.5">
            {hasPromo && <span className="rounded-full bg-[#f07832] px-2.5 py-1 text-[10px] font-bold tracking-wide text-white">-{discountPercent}%</span>}
            {product.isNew && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-slate-700 shadow-sm">Nouveau</span>}
          </div>
          <span className="absolute right-3 top-3 z-10 rounded-full border border-white/80 bg-white/90 px-2.5 py-1 text-[9px] font-semibold text-slate-600 backdrop-blur">{product.condition}</span>
          <Link href={`/produit/${product.slug}`} className="flex h-full w-full items-center justify-center">
            <ProductImage src={mainImage} alt={product.name} className="transition-transform duration-500 group-hover:scale-105" />
          </Link>
          <Link href={`/produit/${product.slug}`} aria-label={`Voir ${product.name}`} className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-800 shadow-sm transition hover:bg-blue-600 hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1 sm:px-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[.13em] text-blue-600 sm:text-[10px]">
          <span className="truncate">{product.brand?.name || "Fabiano sélection"}</span>
          <span className="truncate text-slate-400">{product.category?.name || "Accessoire"}</span>
        </div>
        <h3 className="min-h-[2.7rem] text-[13px] font-bold leading-5 text-slate-900 sm:text-sm">
          <Link href={`/produit/${product.slug}`} className="transition-colors hover:text-blue-600">{product.name}</Link>
        </h3>
        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-amber-700">
          <ImageOff className="h-3.5 w-3.5" />
          <span>État indiqué : {product.condition} · à vérifier en boutique</span>
        </div>
        <div className="mt-auto border-t border-slate-100 pt-3.5">
          <div className="mb-3 flex items-end justify-between gap-2">
            <div>
              <p className="text-[10px] text-slate-400">Prix boutique</p>
              <p className="text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">{formatFCFA(currentPrice)}</p>
              {hasPromo && <p className="text-[10px] text-slate-400 line-through">{formatFCFA(product.price)}</p>}
            </div>
            <span className={`mb-1 whitespace-nowrap text-[9px] font-semibold ${product.catalogReviewRequired ? "text-amber-700" : product.stock > 0 ? "text-emerald-700" : "text-amber-700"}`}>
              {product.catalogReviewRequired ? "Disponibilité à confirmer" : product.stock > 0 ? "● Disponible" : "Sur commande"}
            </span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button onClick={handleAddToCart} className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-bold transition ${added ? "bg-emerald-600 text-white" : "bg-[#101828] text-white hover:bg-blue-600"}`}>
              {added ? <><Check className="h-3.5 w-3.5"/> Ajouté</> : <><ShoppingBag className="h-3.5 w-3.5"/> Ajouter au panier</>}
            </button>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Commander sur WhatsApp" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eafaf0] text-[#128c4b] transition hover:bg-[#25D366] hover:text-white">
              <MessageCircle className="h-4 w-4"/>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
