import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, MapPin, MessageCircle, PackageCheck, Search, ShieldCheck, Smartphone, Sparkles, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/shop/ProductCard";
import { SITE_INFO } from "@/lib/constants";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, arrivals, promotions, categories] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true, isFeatured: true }, include: { category: true, brand: true, images: { orderBy: { displayOrder: "asc" } } }, take: 8, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ where: { isActive: true, isNew: true }, include: { category: true, brand: true, images: { orderBy: { displayOrder: "asc" } } }, take: 4, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ where: { isActive: true, isPromo: true }, include: { category: true, brand: true, images: { orderBy: { displayOrder: "asc" } } }, take: 4, orderBy: { promoPrice: "asc" } }),
    prisma.category.findMany({ orderBy: { displayOrder: "asc" }, include: { _count: { select: { products: { where: { isActive: true } } } } } }),
  ]);

  return (
    <div className="pb-20">
      <section className="relative isolate overflow-hidden bg-[#0b1220] text-white">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-blue-600/25 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-48 left-[28%] h-[30rem] w-[30rem] rounded-full bg-orange-500/15 blur-[110px]" />
        <div className="relative mx-auto grid min-h-[560px] max-w-[1440px] items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_.9fr] lg:px-14 lg:py-20">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.07] px-4 py-2 text-[11px] font-semibold text-slate-200"><span className="h-2 w-2 rounded-full bg-emerald-400" /><MapPin className="h-3.5 w-3.5 text-orange-300" /> Avenue Kennedy · Yaoundé</div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[.28em] text-blue-300">Bienvenue chez Fabiano Telecom</p>
            <h1 className="max-w-[760px] text-[clamp(2.8rem,6vw,5.8rem)] font-semibold leading-[.98] tracking-[-.065em]">La technologie<br />qui vous <span className="bg-gradient-to-r from-blue-300 via-sky-200 to-orange-300 bg-clip-text text-transparent">ressemble.</span></h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">Explorez notre sélection de smartphones et d’accessoires. Trouvez votre prochain appareil, comparez les options et échangez avec notre équipe avant de commander.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/catalogue" className="inline-flex items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-950/40 transition hover:-translate-y-0.5 hover:bg-blue-500">Explorer le catalogue <ArrowRight className="h-4 w-4" /></Link>
              <a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10"><MessageCircle className="h-4 w-4 text-emerald-300" /> Parler à un conseiller</a>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/10 pt-6 text-xs text-slate-300">
              <span className="inline-flex items-center gap-2"><PackageCheck className="h-4 w-4 text-blue-300" /> Commande en ligne</span>
              <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-blue-300" /> Livraison à confirmer</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-blue-300" /> Conseil en boutique</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="absolute -inset-5 rounded-[36px] bg-gradient-to-br from-blue-500/25 to-orange-400/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[30px] border border-white/15 bg-white/10 p-2 shadow-2xl backdrop-blur">
              <div className="relative aspect-[4/4.5] overflow-hidden rounded-[23px] bg-slate-800">
                <img src="/images/boutique-fabiano.jpg" alt="Boutique Fabiano Telecom à Yaoundé" className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07101e] via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8"><p className="text-[10px] font-bold uppercase tracking-[.22em] text-blue-200">Votre adresse tech</p><p className="mt-2 text-3xl font-semibold tracking-tight">Fabiano Telecom</p><div className="mt-3 flex items-center justify-between gap-3"><p className="text-xs text-slate-300">Avenue Kennedy · Yaoundé</p><Link href="/contact" className="inline-flex items-center gap-1 rounded-lg bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900 transition hover:bg-blue-100">Visiter <ArrowUpRight className="h-3.5 w-3.5" /></Link></div></div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-white/10 bg-[#17243a] px-5 py-4 shadow-xl sm:block"><div className="flex items-center gap-2 text-xs font-semibold"><BadgeCheck className="h-4 w-4 text-emerald-300" /> Un conseil avant votre achat</div><p className="mt-1 text-[10px] text-slate-400">Notre équipe vous accompagne</p></div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-7 max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_55px_rgba(16,24,40,.09)] sm:grid-cols-3">
          <div className="flex items-center gap-4 px-5 py-5 sm:px-7"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><MapPin className="h-5 w-5" /></span><div><p className="text-sm font-bold text-slate-900">Une boutique physique</p><p className="mt-1 text-xs leading-5 text-slate-500">Retrouvez-nous à Avenue Kennedy, Yaoundé.</p></div></div>
          <div className="flex items-center gap-4 border-t border-slate-100 px-5 py-5 sm:border-l sm:border-t-0 sm:px-7"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><MessageCircle className="h-5 w-5" /></span><div><p className="text-sm font-bold text-slate-900">Un conseil humain</p><p className="mt-1 text-xs leading-5 text-slate-500">Échangez avec notre équipe sur WhatsApp.</p></div></div>
          <div className="flex items-center gap-4 border-t border-slate-100 px-5 py-5 sm:border-l sm:border-t-0 sm:px-7"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-700"><Truck className="h-5 w-5" /></span><div><p className="text-sm font-bold text-slate-900">Livraison & retrait</p><p className="mt-1 text-xs leading-5 text-slate-500">Modalités confirmées selon votre destination.</p></div></div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-4 pt-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-blue-600">Explorer par univers</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Qu’est-ce qui vous ferait plaisir ?</h2><p className="mt-2 text-sm text-slate-500">Parcourez les catégories et trouvez ce qu’il vous faut.</p></div><Link href="/catalogue" className="hidden items-center gap-2 text-xs font-bold text-blue-700 sm:inline-flex">Tout le catalogue <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{categories.map(cat => <Link key={cat.id} href={"/catalogue?category=" + cat.slug} className="group flex min-h-[112px] items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"><span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-blue-700">{cat.image ? <img src={cat.image} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /> : <Smartphone className="h-6 w-6" />}</span><span className="min-w-0"><span className="block text-sm font-bold leading-5 text-slate-900 transition group-hover:text-blue-700">{cat.name}</span><span className="mt-1 block text-[11px] text-slate-500">{cat._count.products} référence{cat._count.products > 1 ? "s" : ""}</span></span></Link>)}</div>
      </section>

      {featured.length > 0 && <section className="mx-auto max-w-[1320px] px-4 pt-20 sm:px-6 lg:px-8"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-orange-600">À découvrir</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">La sélection de la boutique</h2><p className="mt-2 text-sm text-slate-500">Une sélection pour commencer votre exploration.</p></div><Link href="/catalogue" className="inline-flex items-center gap-2 text-xs font-bold text-blue-700">Voir tout <ArrowRight className="h-4 w-4" /></Link></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{featured.map(product => <ProductCard key={product.id} product={product} />)}</div></section>}

      {promotions.length > 0 && <section className="mx-auto max-w-[1320px] px-4 pt-20 sm:px-6 lg:px-8"><div className="relative overflow-hidden rounded-[28px] bg-[#101d35] px-6 py-9 text-white sm:px-10 sm:py-11"><div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-orange-500/20 blur-[80px]" /><div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-orange-300">Offres de la boutique</p><h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Les offres en cours</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Consultez les prix affichés et contactez-nous pour confirmer la disponibilité avant commande.</p></div><Link href="/catalogue?isPromo=true" className="inline-flex items-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-xs font-bold text-slate-900 transition hover:bg-orange-100 sm:self-auto">Voir les offres <ArrowRight className="h-4 w-4" /></Link></div></div><div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{promotions.map(product => <ProductCard key={product.id} product={product} />)}</div></section>}

      {arrivals.length > 0 && <section className="mx-auto max-w-[1320px] px-4 pt-20 sm:px-6 lg:px-8"><div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-[11px] font-bold uppercase tracking-[.2em] text-blue-600"><Sparkles className="mr-1 inline h-3.5 w-3.5" /> Nouveautés</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Récemment ajoutés</h2></div><Link href="/catalogue?isNew=true" className="inline-flex items-center gap-2 text-xs font-bold text-blue-700">Tout voir <ArrowRight className="h-4 w-4" /></Link></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">{arrivals.map(product => <ProductCard key={product.id} product={product} />)}</div></section>}

      <section className="mx-auto max-w-[1320px] px-4 pt-20 sm:px-6 lg:px-8"><div className="grid overflow-hidden rounded-[28px] border border-slate-200 bg-[#f5f7fb] lg:grid-cols-[1fr_auto]"><div className="p-7 sm:p-10"><p className="text-[11px] font-bold uppercase tracking-[.2em] text-blue-700">Besoin d’un avis ?</p><h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">Le bon appareil commence par le bon conseil.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">Décrivez votre besoin et votre budget. L’équipe Fabiano Telecom pourra vous orienter vers les références disponibles.</p><a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#101828] px-5 py-3.5 text-xs font-bold text-white transition hover:bg-blue-700"><MessageCircle className="h-4 w-4" /> Discuter sur WhatsApp <ArrowUpRight className="h-4 w-4" /></a></div><div className="flex items-center justify-center border-t border-slate-200 p-8 lg:border-l lg:border-t-0"><div className="max-w-[220px] text-center"><span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-blue-700 shadow-sm"><Search className="h-7 w-7" /></span><p className="mt-4 text-sm font-bold text-slate-900">Vous savez déjà ce que vous cherchez ?</p><Link href="/catalogue" className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-blue-700">Lancer une recherche <ArrowRight className="h-4 w-4" /></Link></div></div></div></section>
    </div>
  );
}
