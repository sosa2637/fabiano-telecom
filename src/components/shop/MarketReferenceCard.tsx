"use client";

import React, { useState } from "react";
import { ShoppingBag, MessageCircle, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { SITE_INFO } from "@/lib/constants";
import { formatFCFA } from "@/lib/whatsapp";

interface Props {
  product: {
    id: string;
    name: string;
    brand: { name: string };
    category: { name: string };
    variant?: string;
    observedPrice?: number | null;
    observedListPrice?: number | null;
    referenceCode?: string | null;
    note?: string | null;
    seller?: string;
    sourceUrl?: string | null;
    imageUrl?: string | null;
    condition?: string;
  };
}

export default function MarketReferenceCard({ product }: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const message = encodeURIComponent(
    `Bonjour Fabiano Telecom, je souhaite connaître votre prix et la disponibilité de : ${product.name}${product.variant ? " (" + product.variant + ")" : ""}.`
  );
  const whatsappUrl = SITE_INFO.whatsappUrl
    ? `${SITE_INFO.whatsappUrl}${SITE_INFO.whatsappUrl.includes("?") ? "&" : "?"}text=${message}`
    : "#";
  const price = product.observedPrice || 0;

  const handleAddToCart = () => {
    addItem({
      id: `market-${product.id}`,
      productId: `market-${product.id}`,
      name: product.name,
      slug: `reference-${product.id}`,
      price,
      image: product.imageUrl || "",
      variantName: product.variant || "Référence catalogue",
      brandName: product.brand?.name,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_22px_55px_rgba(16,24,40,.12)]">
      <div className="relative m-2.5 overflow-hidden rounded-[19px] bg-gradient-to-br from-[#f7f8fa] to-[#edf1f7]">
        <div className="relative aspect-[1/1.08] w-full p-5 sm:p-6">
          <span className="absolute left-3 top-3 z-10 rounded-full bg-blue-600 px-2.5 py-1 text-[9px] font-bold text-white">Fabiano Telecom</span>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} loading="lazy" className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-2xl border border-slate-200/80 bg-white/70 px-4 text-center text-xs font-semibold text-slate-400">{product.name}</div>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1 sm:px-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[.13em] text-blue-600 sm:text-[10px]">
          <span className="truncate">{product.brand?.name || "Fabiano sélection"}</span>
          <span className="truncate text-slate-400">{product.category?.name || "Catalogue"}</span>
        </div>
        <h3 className="min-h-[2.7rem] text-[13px] font-bold leading-5 text-slate-900 sm:text-sm">{product.name}</h3>
        <p className="mt-2 min-h-5 text-[11px] leading-5 text-slate-500">{product.variant || "Référence catalogue"}</p>
        <div className="mt-auto border-t border-slate-100 pt-3.5">
          <div className="mb-3 flex min-h-[76px] items-center rounded-xl bg-slate-50 p-3">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Prix catalogue observé</p>
              <p className="mt-1 text-base font-extrabold text-slate-900">{product.observedPrice ? formatFCFA(product.observedPrice) : "Sur devis"}</p>
              {product.observedListPrice && product.observedPrice && product.observedListPrice > product.observedPrice && (
                <p className="mt-1 text-[10px] text-slate-400 line-through">{formatFCFA(product.observedListPrice)}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button type="button" onClick={handleAddToCart} className={`flex items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-[11px] font-bold transition ${added ? "bg-emerald-600 text-white" : "bg-[#101828] text-white hover:bg-blue-600"}`}>
              {added ? <><Check className="h-3.5 w-3.5" /> Ajouté</> : <><ShoppingBag className="h-3.5 w-3.5" /> Ajouter au panier</>}
            </button>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={`Demander ${product.name} sur WhatsApp`} className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eafaf0] text-[#128c4b] transition hover:bg-[#25D366] hover:text-white">
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
