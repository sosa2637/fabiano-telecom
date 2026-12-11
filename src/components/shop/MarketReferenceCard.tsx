"use client";

import React from "react";
import { MessageCircle, ImageOff, ExternalLink } from "lucide-react";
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
  const [imageFailed, setImageFailed] = React.useState(false);
  const message = encodeURIComponent(
    `Bonjour Fabiano Telecom, je souhaite connaître votre prix et la disponibilité de : ${product.name}${product.variant ? " (" + product.variant + ")" : ""}.`
  );
  const whatsappUrl = SITE_INFO.whatsappUrl
    ? `${SITE_INFO.whatsappUrl}${SITE_INFO.whatsappUrl.includes("?") ? "&" : "?"}text=${message}`
    : "#";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative flex aspect-[1/1.02] items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 p-5">
        {product.imageUrl && !imageFailed ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" onError={() => setImageFailed(true)} className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 hover:scale-105" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white/70 text-slate-400">
            <ImageOff className="h-8 w-8" />
            <span className="text-[10px] font-semibold uppercase tracking-wide">Photo à vérifier</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-blue-600 px-2.5 py-1 text-[9px] font-bold text-white">Fabiano Telecom</span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-wider text-blue-700">
          <span>{product.brand.name}</span>
          <span className="truncate text-slate-400">{product.category.name}</span>
        </div>
        <h3 className="mt-2 min-h-10 text-sm font-bold leading-5 text-slate-900">{product.name}</h3>
        {product.variant && <p className="mt-1 text-[11px] leading-5 text-slate-500">{product.variant}</p>}
        <div className="mt-3 rounded-xl bg-slate-50 p-3">
          <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Prix catalogue</p>
          <p className="mt-1 text-base font-extrabold text-slate-900">{product.observedPrice ? formatFCFA(product.observedPrice) : "Sur devis"}</p>
          {product.observedListPrice && product.observedPrice && product.observedListPrice > product.observedPrice && <p className="mt-1 text-[10px] text-slate-400 line-through">{formatFCFA(product.observedListPrice)}</p>}
          
        </div>
        <div className="mt-auto grid grid-cols-1 gap-2 pt-3">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#128c4b] px-3 py-2.5 text-[11px] font-bold text-white hover:bg-[#0d713c]">
            <MessageCircle className="h-4 w-4" /> Commander sur WhatsApp
          </a>
          {product.sourceUrl && <a href={product.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-blue-700">Voir la référence source <ExternalLink className="h-3 w-3" /></a>}
        </div>
      </div>
    </article>
  );
}