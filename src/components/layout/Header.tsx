"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Smartphone, Search, ShoppingBag, Menu, X, Phone, MessageCircle, Truck, ArrowUpRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { SITE_INFO } from "@/lib/constants";

export default function Header() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [mobileMenuOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push("/catalogue?search=" + encodeURIComponent(searchQuery.trim()));
    setMobileMenuOpen(false);
  };

  const links = [
    ["/", "Accueil"],
    ["/catalogue", "Tout le catalogue"],
    ["/catalogue?category=smartphones", "Smartphones"],
    ["/catalogue?category=chargeurs-cables", "Accessoires"],
    ["/catalogue?isPromo=true", "Offres"],
    ["/suivi", "Suivi commande"],
    ["/contact", "Nous trouver"],
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 shadow-[0_4px_24px_rgba(16,24,40,.04)] backdrop-blur-xl">
      <div className="bg-[#0b1220] px-4 py-2 text-[10px] text-slate-300 sm:text-[11px]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /><span>Avenue Kennedy · Yaoundé, Cameroun</span></div>
          <div className="flex items-center gap-4">
            <a href="tel:+237695356640" className="inline-flex items-center gap-1.5 transition hover:text-white"><Phone className="h-3 w-3" /><span>+237 6 95 35 66 40</span></a>
            <Link href="/suivi" className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"><Truck className="h-3 w-3" /> Suivre ma commande</Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Fabiano Telecom - Accueil">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-md shadow-blue-900/15"><Smartphone className="h-5 w-5" /></span>
          <span><span className="block text-[17px] font-black leading-none tracking-[-.06em] text-[#101828] sm:text-[20px]">FABIANO <span className="text-[#f07832]">TELECOM</span></span><span className="mt-1 block text-[8px] font-semibold uppercase tracking-[.16em] text-slate-400">Votre boutique tech à Yaoundé</span></span>
        </Link>

        <form onSubmit={handleSearch} className="relative mx-auto hidden max-w-[580px] flex-1 md:block">
          <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Rechercher un téléphone, une marque, un accessoire…" aria-label="Rechercher un produit" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-4 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10" />
          <button type="submit" aria-label="Rechercher" className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700"><Search className="h-4 w-4" /></button>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500 hover:text-white lg:flex"><MessageCircle className="h-4 w-4" /> Conseiller</a>
          <Link href="/panier" className="relative flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 transition hover:border-blue-200 hover:bg-blue-50"><ShoppingBag className="h-[18px] w-[18px]" /><span className="hidden sm:inline">Panier</span>{totalItems > 0 && <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f07832] px-1 text-[10px] font-bold text-white">{totalItems}</span>}</Link>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden" aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}>{mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>

      <nav className="hidden border-t border-slate-100 md:block">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1">{links.slice(0, 5).map(([href, label]) => <Link key={href} href={href} className={"rounded-lg px-3 py-3 text-[12px] font-semibold transition " + (label === "Offres" ? "text-orange-600 hover:bg-orange-50" : "text-slate-600 hover:bg-slate-50 hover:text-blue-700")}>{label}</Link>)}</div>
          <div className="flex items-center gap-1"><Link href="/suivi" className="rounded-lg px-3 py-3 text-[12px] font-semibold text-slate-500 hover:bg-slate-50">Suivi de commande</Link><Link href="/contact" className="inline-flex items-center gap-1 rounded-lg px-3 py-3 text-[12px] font-semibold text-slate-700 hover:bg-slate-50">Boutique & contact <ArrowUpRight className="h-3 w-3" /></Link></div>
        </div>
      </nav>

      {mobileMenuOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[100] bg-slate-950/55 backdrop-blur-sm md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <aside role="dialog" aria-modal="true" aria-label="Menu de navigation" className="absolute inset-y-0 right-0 flex h-[100dvh] w-[min(88vw,390px)] flex-col overflow-y-auto overscroll-contain bg-white p-5 shadow-2xl sm:p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4"><div><strong className="block text-lg text-slate-900">Explorer la boutique</strong><span className="mt-1 block text-[11px] text-slate-500">Fabiano Telecom · Yaoundé</span></div><button onClick={() => setMobileMenuOpen(false)} className="rounded-xl bg-slate-100 p-2.5 text-slate-800" aria-label="Fermer le menu"><X className="h-5 w-5" /></button></div>
            <form onSubmit={handleSearch} className="relative mb-5 shrink-0"><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Rechercher un produit…" aria-label="Rechercher un produit" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 pr-11 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" /><button type="submit" aria-label="Rechercher" className="absolute right-2 top-2 rounded-lg bg-blue-600 p-2 text-white"><Search className="h-4 w-4" /></button></form>
            <nav aria-label="Navigation mobile" className="flex-1 space-y-1">{links.map(([href, label]) => <Link key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">{label}</Link>)}</nav>
            <div className="mt-5 border-t border-slate-100 pt-5"><a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 p-3.5 font-bold text-white"><MessageCircle className="h-4 w-4" /> WhatsApp Direct</a><p className="mt-3 text-center text-[10px] text-slate-400">Avenue Kennedy · Yaoundé, Cameroun</p></div>
          </aside>
        </div>,
        document.body
      )}
    </header>
  );
}
