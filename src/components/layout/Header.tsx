"use client";

import React, { useState } from "react";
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
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) { router.push(`/catalogue?search=${encodeURIComponent(searchQuery.trim())}`); setMobileMenuOpen(false); }
  };
  const links = [
    ["/", "Accueil"], ["/catalogue", "Catalogue"], ["/catalogue?category=smartphones", "Smartphones"],
    ["/catalogue?category=chargeurs-cables", "Accessoires"], ["/catalogue?isPromo=true", "Promotions"],
    ["/suivi", "Suivi colis"], ["/contact", "Notre boutique"],
  ];
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
      <div className="bg-[#101828] px-4 py-2 text-[10px] text-slate-300 sm:text-[11px]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          <div className="flex items-center gap-2"><span className="rounded-md bg-[#f07832] px-2 py-1 text-[9px] font-extrabold uppercase tracking-wider text-white">Yaoundé</span><span className="hidden sm:inline">Avenue Kennedy · Expédition dans les 10 régions du Cameroun</span><span className="sm:hidden">Boutique Avenue Kennedy</span></div>
          <div className="flex items-center gap-4"><a href="tel:+237695356640" className="inline-flex items-center gap-1.5 transition hover:text-white"><Phone className="h-3 w-3"/><span>+237 6 95 35 66 40</span></a><Link href="/suivi" className="hidden items-center gap-1.5 transition hover:text-white sm:inline-flex"><Truck className="h-3 w-3"/>Suivi colis</Link></div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-lg shadow-blue-900/15"><Smartphone className="h-5 w-5"/></span>
          <span><span className="block text-[19px] font-black leading-none tracking-[-.06em] text-[#101828] sm:text-[22px]">FABIANO <span className="text-[#f07832]">TELECOM</span></span><span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.16em] text-slate-400">Avenue Kennedy · Yaoundé</span></span>
        </Link>
        <form onSubmit={handleSearch} className="relative mx-auto hidden max-w-[560px] flex-1 md:block">
          <input value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Que recherchez-vous aujourd'hui ?" className="h-11 w-full rounded-xl border border-slate-200 bg-[#f7f8fa] pl-4 pr-12 text-sm text-slate-800 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-500/10"/>
          <button type="submit" aria-label="Rechercher" className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700"><Search className="h-4 w-4"/></button>
        </form>
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-2 rounded-xl bg-[#eafaf0] px-3.5 py-2.5 text-xs font-bold text-[#128c4b] transition hover:bg-[#25D366] hover:text-white lg:flex"><MessageCircle className="h-4 w-4"/> WhatsApp Direct</a>
          <Link href="/panier" className="relative flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"><ShoppingBag className="h-[18px] w-[18px]"/><span className="hidden sm:inline">Panier</span>{totalItems>0&&<span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f07832] px-1 text-[10px] font-bold text-white">{totalItems}</span>}</Link>
          <button onClick={()=>setMobileMenuOpen(!mobileMenuOpen)} className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden" aria-label="Menu">{mobileMenuOpen?<X className="h-5 w-5"/>:<Menu className="h-5 w-5"/>}</button>
        </div>
      </div>
      <nav className="hidden border-t border-slate-100 md:block">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1">{links.slice(0,5).map(([href,label])=><Link key={href} href={href} className={`rounded-lg px-3 py-3 text-[12px] font-semibold transition ${label==="Promotions"?"text-[#e56c32] hover:bg-orange-50":"text-slate-600 hover:bg-slate-50 hover:text-blue-700"}`}>{label}</Link>)}</div>
          <div className="flex items-center gap-1"><Link href="/suivi" className="rounded-lg px-3 py-3 text-[12px] font-semibold text-slate-500 hover:bg-slate-50">Suivi de commande</Link><Link href="/contact" className="inline-flex items-center gap-1 rounded-lg px-3 py-3 text-[12px] font-semibold text-slate-700 hover:bg-slate-50">Boutique & Contact <ArrowUpRight className="h-3 w-3"/></Link></div>
        </div>
      </nav>
      {mobileMenuOpen&&<div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm md:hidden" onClick={()=>setMobileMenuOpen(false)}><div className="absolute right-0 top-0 h-full w-[ min(88%,380px)] overflow-y-auto bg-white p-6 shadow-2xl" onClick={e=>e.stopPropagation()}><div className="mb-6 flex items-center justify-between"><strong className="text-lg text-slate-900">Explorer la boutique</strong><button onClick={()=>setMobileMenuOpen(false)} className="rounded-xl bg-slate-100 p-2"><X className="h-5 w-5"/></button></div><form onSubmit={handleSearch} className="relative mb-5"><input value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Rechercher un produit..." className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 pr-11 text-sm"/><button className="absolute right-2 top-2 rounded-lg bg-blue-600 p-2 text-white"><Search className="h-4 w-4"/></button></form><div className="space-y-1">{links.map(([href,label])=><Link key={href} href={href} onClick={()=>setMobileMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700">{label}</Link>)}</div><a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-[#25D366] p-3 font-bold text-white"><MessageCircle className="h-4 w-4"/> WhatsApp Direct</a></div></div>}
    </header>
  );
}
