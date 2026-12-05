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
      {/* 1. HERO BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white pt-8 pb-16 lg:pt-14 lg:pb-24">
        {/* Decorative background glow */}
        <div className="absolute top-0 right-1/4 -z-0 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-10 -z-0 h-80 w-80 rounded-full bg-orange-600/15 blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Pill Location */}
              <div className="inline-flex items-center space-x-2 rounded-full bg-slate-800/80 px-4 py-1.5 text-xs font-semibold text-slate-200 border border-slate-700/60 backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                <span>Boutique Physique Avenue Kennedy, Yaoundé</span>
                <span className="h-1 w-1 rounded-full bg-slate-500"></span>
                <span className="text-emerald-400 font-bold">Ouvert 7j/7</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight text-white">
                Vente de Smartphones & Accessoires Certifiés à{" "}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400 bg-clip-text text-transparent">
                  Yaoundé
                </span>
              </h1>

              {/* Subtext */}
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Découvrez les derniers <span className="font-semibold text-white">iPhone, Samsung Galaxy, Tecno, Infinix</span> et accessoires d'origine au meilleur prix en FCFA. Retrait gratuit au comptoir Avenue Kennedy ou expédition sécurisée sous 24h dans les 10 régions du Cameroun.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/catalogue"
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition"
                >
                  <Smartphone className="h-4 w-4" />
                  <span>Voir le catalogue (40+ modèles)</span>
                </Link>

                <a
                  href={SITE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 hover:bg-[#128C7E] transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Commander sur WhatsApp</span>
                </a>

                <Link
                  href="/contact"
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-xl bg-slate-800/90 border border-slate-700 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-700 transition"
                >
                  <MapPin className="h-4 w-4 text-orange-400" />
                  <span>Nous trouver</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 text-left">
                <div>
                  <p className="text-lg sm:text-xl font-black text-white">100%</p>
                  <p className="text-[11px] text-slate-400">D'origine & Garantis</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-black text-white">10 Régions</p>
                  <p className="text-[11px] text-slate-400">Expédition Sécurisée</p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-black text-white">MoMo & OM</p>
                  <p className="text-[11px] text-slate-400">Paiement Mobile Simple</p>
                </div>
              </div>
            </div>

            {/* Right Showcase: Real Boutique Photo */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md rounded-3xl bg-gradient-to-tr from-blue-500/20 to-orange-500/20 p-2 sm:p-3 ring-1 ring-white/10 shadow-2xl">
                <div className="overflow-hidden rounded-2xl bg-slate-900 relative aspect-[4/4.5]">
                  <img
                    src="/images/boutique-fabiano.jpg"
                    alt="Boutique Fabiano Telecom Avenue Kennedy Yaoundé"
                    className="h-full w-full object-cover object-top hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>

                  {/* Overlaid Badge */}
                  <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md p-3.5 rounded-xl border border-white/10 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white flex items-center space-x-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>Boutique Fabiano Telecom</span>
                      </p>
                      <p className="text-[11px] text-slate-300">
                        Avenue Kennedy, Yaoundé - En plein cœur de la ville
                      </p>
                    </div>
                    <Link
                      href="/contact"
                      className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold rounded-lg transition"
                    >
                      Plan
                    </Link>
                  </div>
                </div>
              </div>
            </div>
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
