import React from "react";
import Link from "next/link";
import {
  Smartphone,
  ShieldCheck,
  Truck,
  MessageCircle,
  CreditCard,
  MapPin,
  ArrowRight,
  Sparkles,
  Flame,
  CheckCircle2,
  Clock,
  PhoneCall,
  Star,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/shop/ProductCard";
import { SITE_INFO, CAMEROON_CITIES } from "@/lib/constants";

export const revalidate = 60; // Revalidate page every 60s

export default async function HomePage() {
  // Fetch products, categories and reviews in parallel
  const [
    popularPhones,
    newProducts,
    promoProducts,
    categories,
    brands,
    reviews,
  ] = await Promise.all([
    // Popular smartphones
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    // New Arrivals
    prisma.product.findMany({
      where: { isActive: true, isNew: true },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    // Promo Products
    prisma.product.findMany({
      where: { isActive: true, isPromo: true },
      include: {
        category: true,
        brand: true,
        images: { orderBy: { displayOrder: "asc" } },
      },
      take: 8,
      orderBy: { promoPrice: "asc" },
    }),
    // Categories
    prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    }),
    // Brands
    prisma.brand.findMany({
      where: { isPopular: true },
      take: 10,
    }),
    // Approved Reviews
    prisma.review.findMany({
      where: { isApproved: true },
      take: 3,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-16 pb-16">
      {/* 1. PREMIUM EDITORIAL HERO */}
      <section className="relative overflow-hidden bg-[#0c1424] text-white">
        <div className="pointer-events-none absolute -right-24 -top-32 h-[34rem] w-[34rem] rounded-full bg-blue-600/20 blur-[110px]"/>
        <div className="pointer-events-none absolute -bottom-40 left-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-[100px]"/>
        <div className="relative mx-auto grid min-h-[620px] max-w-[1440px] items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:px-12 lg:py-20">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.06] px-4 py-2 text-[11px] font-semibold text-slate-200 backdrop-blur"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"/><MapPin className="h-3.5 w-3.5 text-orange-300"/> Avenue Kennedy, Yaoundé <span className="text-slate-500">·</span><span className="text-emerald-300">Ouvert 7j/7</span></div>
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[.28em] text-blue-300">La technologie, en toute confiance</p>
            <h1 className="max-w-[780px] text-[clamp(2.7rem,5.5vw,5.4rem)] font-semibold leading-[.99] tracking-[-.065em] text-white">Le meilleur de la tech.<br/><span className="bg-gradient-to-r from-blue-300 via-sky-200 to-orange-300 bg-clip-text text-transparent">Au cœur de Yaoundé.</span></h1>
            <p className="mt-7 max-w-xl text-[15px] leading-7 text-slate-300 sm:text-base">iPhone, Samsung Galaxy, Tecno, Infinix et accessoires soigneusement sélectionnés. Retrouvez la boutique Fabiano Telecom en ligne et commandez simplement, partout au Cameroun.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/catalogue" className="inline-flex items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-[0_12px_35px_rgba(37,99,235,.28)] transition hover:-translate-y-0.5 hover:bg-blue-500"><Smartphone className="h-4 w-4"/> Explorer le catalogue <ArrowRight className="h-4 w-4"/></Link>
              <a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[.06] px-6 py-4 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"><MessageCircle className="h-4 w-4 text-emerald-300"/> Parler à un conseiller</a>
            </div>
            <div className="mt-12 grid max-w-lg grid-cols-3 border-t border-white/10 pt-6">
              <div><p className="text-2xl font-semibold tracking-tight text-white">10</p><p className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">Régions livrées</p></div>
              <div className="border-l border-white/10 pl-5"><p className="text-2xl font-semibold tracking-tight text-white">7j/7</p><p className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">À votre service</p></div>
              <div className="border-l border-white/10 pl-5"><p className="text-2xl font-semibold tracking-tight text-white">MoMo</p><p className="mt-1 text-[10px] uppercase tracking-wider text-slate-400">& Orange Money</p></div>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[570px]">
            <div className="absolute -inset-5 rounded-[34px] bg-gradient-to-br from-blue-500/20 to-orange-400/10 blur-2xl"/>
            <div className="relative overflow-hidden rounded-[28px] border border-white/15 bg-slate-800 p-2 shadow-2xl">
              <div className="relative aspect-[4/4.7] overflow-hidden rounded-[21px] bg-slate-900">
                <img src="/images/boutique-fabiano.jpg" alt="Équipe et espace de vente Fabiano Telecom à Yaoundé" className="h-full w-full object-cover object-center transition duration-700 hover:scale-[1.025]"/>
                <div className="absolute inset-0 bg-gradient-to-t from-[#08111f] via-transparent to-transparent"/>
                <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-7">
                  <span className="mb-3 inline-flex rounded-full border border-white/15 bg-black/25 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.18em] text-white/80 backdrop-blur">Votre boutique à Yaoundé</span>
                  <p className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">Fabiano Telecom</p>
                  <div className="mt-2 flex items-center justify-between gap-3"><p className="text-xs text-slate-300">Avenue Kennedy · Centre-ville</p><Link href="/contact" className="rounded-lg bg-[#f07832] px-4 py-2 text-xs font-bold text-white transition hover:bg-orange-500">Nous trouver</Link></div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl border border-white/10 bg-[#17243a] px-5 py-4 shadow-xl sm:block"><div className="flex items-center gap-2 text-xs font-semibold text-white"><ShieldCheck className="h-4 w-4 text-emerald-300"/> Sélection & garantie</div><p className="mt-1 text-[10px] text-slate-400">Un accompagnement de proximité</p></div>
          </div>
        </div>
      </section>

      {/* 2. REASSURANCE BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-5 rounded-2xl shadow-xl border border-slate-100">
          <div className="flex items-center space-x-3.5 p-3 rounded-xl bg-slate-50">
            <div className="h-10 w-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Retrait Boutique Kennedy</p>
              <p className="text-[11px] text-slate-500">Gratuit et immédiat au comptoir</p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5 p-3 rounded-xl bg-slate-50">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Expédition 10 Régions</p>
              <p className="text-[11px] text-slate-500">Sous 24h via Buca, Touristique, etc.</p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5 p-3 rounded-xl bg-slate-50">
            <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">MTN MoMo & Orange Money</p>
              <p className="text-[11px] text-slate-500">Ou espèces à la livraison (Yaoundé)</p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5 p-3 rounded-xl bg-slate-50">
            <div className="h-10 w-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900">Garantie Écrite 1 An</p>
              <p className="text-[11px] text-slate-500">Facture certifiée & SAV local</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES CAROUSEL/GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Trouvez votre bonheur
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Nos Catégories de Produits
            </h2>
          </div>
          <Link
            href="/catalogue"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>Voir tout</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalogue?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl bg-white p-4 shadow-sm hover:shadow-md transition-all border border-slate-100 hover:border-blue-300 flex items-center space-x-3"
            >
              <div className="h-14 w-14 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
                <img
                  src={cat.image || "/images/boutique-fabiano.jpg"}
                  alt={cat.name}
                  className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-600 transition">
                  {cat.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  {cat._count.products} article{cat._count.products > 1 ? "s" : ""}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. POPULAR SMARTPHONES (SMARTPHONES POPULAIRES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-orange-600">
              <Flame className="h-4 w-4" />
              <span>Les plus demandés à Yaoundé</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Smartphones Populaires
            </h2>
          </div>
          <Link
            href="/catalogue?category=smartphones"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>Tous les smartphones</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {popularPhones.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. PROMOTION BANNER / FLASH OFFERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-red-600 via-orange-600 to-amber-600 p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-white/10 blur-2xl"></div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-white text-red-600 uppercase tracking-wider shadow">
                🔥 Ventes Flash & Offres Spéciales
              </span>
              <h3 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                Jusqu'à -35 000 FCFA de Réduction Immédiate !
              </h3>
              <p className="text-sm sm:text-base text-red-50 max-w-xl leading-relaxed">
                Profitez de remises exclusives sur les iPhone 15, Samsung Galaxy S24 Ultra, Tecno Camon 30 et accessoires Oraimo. Stocks limités à la boutique Avenue Kennedy.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/catalogue?isPromo=true"
                  className="rounded-xl bg-white px-5 py-3 text-xs sm:text-sm font-bold text-slate-900 shadow-md hover:bg-slate-100 transition"
                >
                  Voir toutes les promotions
                </Link>
                <span className="text-xs font-semibold text-white/90">
                  Code promo : <span className="underline font-black">FABIANO10</span> (-10%)
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md p-6 border border-white/20 text-center space-y-2">
                <p className="text-xs uppercase font-bold text-white/80">Commandes directes</p>
                <p className="text-xl sm:text-2xl font-black text-white">+237 6 95 35 66 40</p>
                <p className="text-[11px] text-white/80">Service commercial disponible 7j/7</p>
              </div>
            </div>
          </div>
        </div>

        {/* Promo products grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mt-8">
          {promoProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. NEW ARRIVALS (NOUVEAUTÉS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-wider text-blue-600">
              <Sparkles className="h-4 w-4" />
              <span>Derniers arrivages en boutique</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Nouveautés Récentes
            </h2>
          </div>
          <Link
            href="/catalogue?isNew=true"
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>Toutes les nouveautés</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {newProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 7. WHY CHOOSE FABIANO TELECOM */}
      <section className="bg-slate-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Notre engagement
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Pourquoi Acheter Chez Fabiano Telecom ?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">
              Nous mettons un point d'honneur à offrir aux Camerounais des téléphones authentiques avec un service transparent et des garanties concrètes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">100% Produits Authentiques</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Zéro contrefaçon. Tous nos téléphones neufs sont vendus sous blister officiel scellé avec facture avec cachet commercial et garantie constructeur.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Boutique Pignon sur Rue</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Vous pouvez venir nous rencontrer physiquement à notre boutique Avenue Kennedy à Yaoundé. Vous testez votre appareil avant de finaliser votre achat.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 space-y-3">
              <div className="h-12 w-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                <Truck className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Expédition Rapide & Sécurisée</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Que vous soyez à Douala, Bafoussam, Garoua ou Maroua, nous expédions avec des agences fiables avec bordereau de suivi et photo du colis envoyé sur WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. DELIVERY & SHIPPING TO ALL 10 REGIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-10 border border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-600/20 text-blue-400 text-xs font-bold border border-blue-500/30">
                <Truck className="h-4 w-4" />
                <span>Réseau Logistique Cameroun</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                Nous Livrons à Yaoundé et dans les 10 Régions du Cameroun
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Nos colis sont emballés avec du papier bulle et scellés avec un ruban de sécurité. Vous recevez votre reçu d'agence de transport immédiatement après expédition.
              </p>

              <div className="space-y-2 pt-2 text-xs">
                <div className="flex items-center space-x-2 text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span><strong className="text-white">Yaoundé :</strong> Livraison coursier express moto en 1h à 4h (1 500 FCFA) ou retrait gratuit</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span><strong className="text-white">Douala & Ouest :</strong> Expédition sous 24h via Buca, Finexs, Touristique (3 000 FCFA)</span>
                </div>
                <div className="flex items-center space-x-2 text-slate-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  <span><strong className="text-white">Grand Nord & Est :</strong> Expédition Touristique Express et Danay en 24h-48h (4 500 FCFA)</span>
                </div>
              </div>
            </div>

            {/* Cameroon Cities Badges */}
            <div className="lg:col-span-6 bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Principales villes desservies :
              </p>
              <div className="flex flex-wrap gap-2">
                {CAMEROON_CITIES.slice(0, 12).map((city) => (
                  <span
                    key={city.name}
                    className="px-3 py-1.5 rounded-lg bg-slate-800/80 text-slate-200 text-xs font-medium border border-slate-700/60"
                  >
                    📍 {city.name} <span className="text-[10px] text-slate-400">({city.estimatedHours})</span>
                  </span>
                ))}
              </div>
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Besoin d'une expédition spéciale ?</span>
                <a
                  href={`https://wa.me/${SITE_INFO.whatsappNumber}?text=Bonjour%2C%20je%20souhaite%20conna%C3%AEtre%20les%20frais%20de%20livraison%20pour%20ma%20ville.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-400 hover:underline"
                >
                  Demander sur WhatsApp →
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. REVIEWS (AVIS CLIENTS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Témoignages réels
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Ce Que Disent Nos Clients
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center space-x-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed italic">
              "J'ai acheté mon iPhone 15 Pro Max chez Fabiano Telecom à Avenue Kennedy. Le téléphone est scellé d'origine et la facture avec garantie est très claire. Service au top !"
            </p>
            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900">Arsène M.</span>
              <span className="text-slate-400">Yaoundé (Bastos)</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center space-x-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed italic">
              "J'habite à Douala (Bonapriso). J'ai commandé mon Samsung Galaxy S24 Ultra par WhatsApp. Expédié via Buca Voyages et reçu le lendemain intact. Très rassurant !"
            </p>
            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900">Christian N.</span>
              <span className="text-slate-400">Douala</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <div className="flex items-center space-x-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed italic">
              "Le chargeur 45W Samsung et le verre trempé de confidentialité sont de vraie qualité d'origine. Les prix sont très corrects pour l'Avenue Kennedy."
            </p>
            <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900">Diane F.</span>
              <span className="text-slate-400">Yaoundé</span>
            </div>
          </div>
        </div>
      </section>

      {/* 10. QUICK CONTACT WHATSAPP CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-950 p-8 sm:p-12 text-center text-white relative overflow-hidden">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <div className="inline-flex h-12 w-12 rounded-2xl bg-[#25D366] text-white items-center justify-center mx-auto shadow-lg shadow-emerald-600/30">
              <MessageCircle className="h-6 w-6" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Un conseil personnalisé ou une commande urgente ?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Discutez directement avec un vendeur en boutique à Yaoundé. Nous vous répondons en moins de 5 minutes sur WhatsApp.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={SITE_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg hover:bg-[#128C7E] transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Ouvrir WhatsApp (+237 6 95 35 66 40)</span>
              </a>
              <a
                href="tel:+237695356640"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 rounded-xl bg-slate-800 px-6 py-3.5 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Appeler directement</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
