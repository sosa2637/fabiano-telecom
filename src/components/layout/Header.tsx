"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Smartphone,
  Search,
  ShoppingBag,
  Menu,
  X,
  Phone,
  MessageCircle,
  Truck,
  MapPin,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { SITE_INFO } from "@/lib/constants";

export default function Header() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/catalogue?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-sm">
      {/* Top Announcement Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950 uppercase tracking-wide">
              Yaoundé
            </span>
            <span>
              Boutique Avenue Kennedy ouverte 7j/7 | Expédition dans les 10 régions du Cameroun
            </span>
          </div>
          <div className="flex items-center space-x-4 text-slate-300">
            <a
              href="tel:+237695356640"
              className="hover:text-amber-400 transition flex items-center space-x-1"
            >
              <Phone className="h-3 w-3" />
              <span>+237 6 95 35 66 40</span>
            </a>
            <Link href="/suivi" className="hover:text-amber-400 transition flex items-center space-x-1">
              <Truck className="h-3 w-3" />
              <span>Suivi colis</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group flex-shrink-0">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 flex items-center">
                FABIANO<span className="text-orange-600 ml-1">TELECOM</span>
              </span>
              <span className="block text-[10px] font-semibold text-slate-500 tracking-wider uppercase">
                Avenue Kennedy • Yaoundé
              </span>
            </div>
          </Link>

          {/* Search Bar (Desktop) */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-lg relative items-center"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un iPhone, Samsung, Tecno, AirPods, chargeur..."
              className="w-full bg-slate-50 border border-slate-200 rounded-full py-2.5 pl-4 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
            />
            <button
              type="submit"
              className="absolute right-1.5 h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition"
              aria-label="Lancer la recherche"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Right Actions */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* WhatsApp CTA button */}
            <a
              href={SITE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:flex items-center space-x-2 bg-[#25D366] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-[#128C7E] transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Direct</span>
            </a>

            {/* Cart Button */}
            <Link
              href="/panier"
              className="relative flex items-center space-x-2 bg-slate-100 hover:bg-slate-200/80 px-3.5 py-2 rounded-xl text-slate-800 transition"
            >
              <ShoppingBag className="h-5 w-5 text-slate-700" />
              <span className="hidden sm:inline text-xs font-bold">Panier</span>
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-orange-600 text-white text-[11px] font-black h-5 w-5 rounded-full flex items-center justify-center shadow">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
              aria-label="Ouvrir le menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="p-3 md:hidden border-t border-slate-100 bg-slate-50">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un modèle ou accessoire..."
              className="w-full bg-white border border-slate-200 rounded-full py-2 pl-4 pr-10 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className="absolute right-1 h-7 w-7 rounded-full bg-blue-600 text-white flex items-center justify-center"
              aria-label="Rechercher"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Primary Navigation Bar (Desktop) */}
      <nav className="hidden md:block bg-slate-900 border-t border-slate-800 text-white text-xs font-semibold">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <Link
              href="/"
              className="px-3.5 py-3 hover:bg-slate-800 text-slate-200 hover:text-white transition"
            >
              Accueil
            </Link>
            <Link
              href="/catalogue"
              className="px-3.5 py-3 hover:bg-slate-800 text-slate-200 hover:text-white transition"
            >
              Tous les produits
            </Link>
            <Link
              href="/catalogue?category=smartphones"
              className="px-3.5 py-3 hover:bg-slate-800 text-slate-200 hover:text-white transition"
            >
              Smartphones
            </Link>
            <Link
              href="/catalogue?category=chargeurs-cables"
              className="px-3.5 py-3 hover:bg-slate-800 text-slate-200 hover:text-white transition"
            >
              Chargeurs & Câbles
            </Link>
            <Link
              href="/catalogue?category=ecouteurs-casques"
              className="px-3.5 py-3 hover:bg-slate-800 text-slate-200 hover:text-white transition"
            >
              Écouteurs & AirPods
            </Link>
            <Link
              href="/catalogue?isPromo=true"
              className="px-3.5 py-3 bg-red-600/20 text-red-400 hover:bg-red-600/30 font-bold transition flex items-center space-x-1"
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse"></span>
              <span>Promotions</span>
            </Link>
            <Link
              href="/catalogue?isNew=true"
              className="px-3.5 py-3 hover:bg-slate-800 text-slate-200 hover:text-white transition"
            >
              Nouveautés
            </Link>
          </div>

          <div className="flex items-center space-x-4 py-2 text-slate-300">
            <Link href="/suivi" className="hover:text-white transition">
              Suivi de commande
            </Link>
            <Link href="/contact" className="hover:text-white transition">
              Boutique & Contact
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm">
          <div className="fixed inset-y-0 left-0 w-4/5 max-w-sm bg-white shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                    <Smartphone className="h-5 w-5" />
                  </div>
                  <span className="font-bold text-slate-900">Fabiano Telecom</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="py-4 space-y-1">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Accueil
                </Link>
                <Link
                  href="/catalogue"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Tous les téléphones & accessoires
                </Link>
                <Link
                  href="/catalogue?category=smartphones"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Smartphones (iPhone, Samsung, Tecno...)
                </Link>
                <Link
                  href="/catalogue?category=ecouteurs-casques"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Écouteurs & AirPods
                </Link>
                <Link
                  href="/catalogue?category=chargeurs-cables"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Chargeurs & Câbles rapides
                </Link>
                <Link
                  href="/catalogue?category=powerbanks-energie"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Powerbanks & Batteries
                </Link>
                <Link
                  href="/catalogue?isPromo=true"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-bold text-orange-600 bg-orange-50"
                >
                  🔥 Offres & Promotions
                </Link>
                <Link
                  href="/suivi"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Suivi de ma commande
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Boutique Avenue Kennedy & Contact
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <a
                href={SITE_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center space-x-2 w-full py-2.5 rounded-xl bg-[#25D366] text-white text-xs font-bold shadow hover:bg-[#128C7E]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp (+237 6 95 35 66 40)</span>
              </a>
              <p className="text-center text-[11px] text-slate-400">
                Avenue Kennedy, Yaoundé, Cameroun
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
