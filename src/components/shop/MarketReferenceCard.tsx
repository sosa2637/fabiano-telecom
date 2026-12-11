"use client";

import React from "react";
import { MessageCircle, ExternalLink, Smartphone, Laptop, Headphones, Watch, Cable, BatteryCharging, ShieldCheck, Tv, HardDrive, Monitor, Mouse, Phone, Camera, Router, Package } from "lucide-react";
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
  const categoryIcon = (() => {
    const slug = product.category?.name?.toLowerCase() || "";
    if (slug.includes("smartphone")) return Smartphone;
    if (slug.includes("ordinateur")) return Laptop;
    if (slug.includes("audio") || slug.includes("casque")) return Headphones;
    if (slug.includes("montre") || slug.includes("connect")) return Watch;
    if (slug.includes("chargeur") || slug.includes("câble") || slug.includes("cable")) return Cable;
    if (slug.includes("powerbank") || slug.includes("batterie")) return BatteryCharging;
    if (slug.includes("verre") || slug.includes("coque") || slug.includes("protection")) return ShieldCheck;
    if (slug.includes("téléviseur") || slug.includes("television")) return Tv;
    if (slug.includes("stockage")) return HardDrive;
    if (slug.includes("écran") || slug.includes("moniteur")) return Monitor;
    if (slug.includes("périphérique") || slug.includes("peripherique")) return Mouse;
    if (slug.includes("téléphone") || slug.includes("telephone")) return Phone;
    if (slug.includes("sécurité") || slug.includes("camera")) return Camera;
    if (slug.includes("réseau") || slug.includes("reseau")) return Router;
    return Package;
  })();
  const CategoryIcon = categoryIcon;
  const message = encodeURIComponent(
    `Bonjour Fabiano Telecom, je souhaite connaître votre prix et la disponibilité de : ${product.name}${product.variant ? " (" + product.variant + ")" : ""}.`
  );
  const whatsappUrl = SITE_INFO.whatsappUrl
    ? `${SITE_INFO.whatsappUrl}${SITE_INFO.whatsappUrl.includes("?") ? "&" : "?"}text=${message}`
    : "#";

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_22px_55px_rgba(16,24,40,.12)]">
      <div className="relative m-2.5 overflow-hidden rounded-[19px] bg-gradient-to-br from-[#f7f8fa] to-[#edf1f7]">
        <div className="relative aspect-[1/1.08] w-full p-5 sm:p-6">
          {product.imageUrl && !imageFailed ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-[radial-gradient(circle_at_50%_35%,rgba(37,99,235,0.10),transparent_42%),linear-gradient(145deg,#ffffff_0%,#f1f5f9_100%)] px-4 py-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-white bg-white/90 text-blue-700 shadow-[0_12px_35px_rgba(15,23,42,0.08)]">
                <CategoryIcon className="h-8 w-8" strokeWidth={1.25} />
              </div>
              <p className="mt-4 line-clamp-2 text-[10px] font-extrabold uppercase tracking-[.14em] text-slate-700">{product.name}</p>
              <span className="mt-2 text-[9px] font-medium text-slate-400">Photo à confirmer</span>
            </div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-blue-600 px-2.5 py-1 text-[9px] font-bold text-white">Fabiano Telecom</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-4 pt-1 sm:px-5">
        <div className="mb-2 flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[.13em] text-blue-600 sm:text-[10px]">
          <span className="truncate">{product.brand.name}</span>
          <span className="truncate text-slate-400">{product.category.name}</span>
        </div>
        <h3 className="min-h-[2.7rem] text-[13px] font-bold leading-5 text-slate-900 sm:text-sm">{product.name}</h3>
        <p className="mt-2 min-h-5 text-[11px] leading-5 text-slate-500">{product.variant || "Référence catalogue"}</p>
        <div className="mt-auto border-t border-slate-100 pt-3.5">
          <div className="mb-3 rounded-xl bg-slate-50 p-3">
            <p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Prix catalogue observé</p>
            <p className="mt-1 text-base font-extrabold text-slate-900">{product.observedPrice ? formatFCFA(product.observedPrice) : "Sur devis"}</p>
            {product.observedListPrice && product.observedPrice && product.observedListPrice > product.observedPrice && (
              <p className="mt-1 text-[10px] text-slate-400 line-through">{formatFCFA(product.observedListPrice)}</p>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#128c4b] px-3 py-2.5 text-[11px] font-bold text-white hover:bg-[#0d713c]">
              <MessageCircle className="h-4 w-4" /> Demander le prix sur WhatsApp
            </a>
            {product.sourceUrl && (
              <a href={product.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-blue-700">
                Voir la référence source <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
