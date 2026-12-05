import React from "react";
import Link from "next/link";
import {
  Smartphone,
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  Clock,
  ShieldCheck,
  Truck,
  CreditCard,
  Lock,
} from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Reassurance Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pb-12 border-b border-slate-800 text-xs">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-blue-600/10 text-blue-400 flex-shrink-0">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Expédition 10 Régions</p>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                Livraison express à Yaoundé et expédition sécurisée via agences partout au Cameroun.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-orange-600/10 text-orange-400 flex-shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Produits Garantis</p>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                Smartphones certifiés d'origine avec facture et garantie constructeur ou boutique jusqu'à 24 mois.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-emerald-600/10 text-emerald-400 flex-shrink-0">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">MTN MoMo & Orange Money</p>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                Paiement mobile sécurisé sans frais cachés ou règlement en espèces à la livraison.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-600/10 text-purple-400 flex-shrink-0">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">Assistance WhatsApp 7j/7</p>
              <p className="text-slate-400 mt-0.5 leading-relaxed">
                Notre équipe commerciale vous conseille et répond en direct au +237 6 95 35 66 40.
              </p>
            </div>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 py-12">
          {/* Col 1: Brand & Presentation */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">
                <Smartphone className="h-5 w-5" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                FABIANO<span className="text-orange-500 ml-1">TELECOM</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              La boutique de référence pour l'achat de smartphones haut de gamme, téléphones économiques et accessoires d'origine à Yaoundé et dans tout le Cameroun.
            </p>
            <div className="pt-2">
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Boutique physique Avenue Kennedy ouverte</span>
              </div>
              <div className="mt-3 flex items-center space-x-3">
                <a
                  href={SITE_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600 hover:text-white transition text-xs font-semibold"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  <span>Rejoignez-nous sur Facebook</span>
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Categories */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Catégories Populaires
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/catalogue?category=smartphones" className="hover:text-white transition">
                  Smartphones Apple iPhone
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=smartphones" className="hover:text-white transition">
                  Samsung Galaxy Série S & A
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=smartphones" className="hover:text-white transition">
                  Tecno Camon & Spark
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=smartphones" className="hover:text-white transition">
                  Infinix Note & Hot
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=chargeurs-cables" className="hover:text-white transition">
                  Chargeurs rapides 20W & 45W
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=powerbanks-energie" className="hover:text-white transition">
                  Powerbanks Anker & Oraimo
                </Link>
              </li>
              <li>
                <Link href="/catalogue?category=telephones-touches" className="hover:text-white transition">
                  Téléphones à touches Nokia
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Useful Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Informations & SAV
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/suivi" className="hover:text-white transition">
                  Suivre ma commande en ligne
                </Link>
              </li>
              <li>
                <Link href="/a-propos" className="hover:text-white transition">
                  À propos de Fabiano Telecom
                </Link>
              </li>
              <li>
                <Link href="/livraison" className="hover:text-white transition">
                  Conditions & Tarifs de Livraison
                </Link>
              </li>
              <li>
                <Link href="/garantie" className="hover:text-white transition">
                  Garantie & Service Après-Vente
                </Link>
              </li>
              <li>
                <Link href="/conditions" className="hover:text-white transition">
                  Conditions Générales de Vente (CGV)
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition">
                  Foire Aux Questions (FAQ)
                </Link>
              </li>
              <li>
                <Link href="/confidentialite" className="hover:text-white transition">
                  Politique de Confidentialité
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Coordinates */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Boutique & Contact
            </h4>
            <div className="space-y-3 text-xs text-slate-400">
              <div className="flex items-start space-x-2.5">
                <MapPin className="h-4 w-4 text-orange-400 flex-shrink-0 mt-0.5" />
                <span>Avenue Kennedy, Yaoundé, Cameroun</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Phone className="h-4 w-4 text-blue-400 flex-shrink-0" />
                <a href="tel:+237695356640" className="hover:text-white">
                  +237 6 95 35 66 40
                </a>
              </div>
              <div className="flex items-center space-x-2.5">
                <MessageCircle className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <a
                  href={SITE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: +237 6 95 35 66 40
                </a>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="h-4 w-4 text-amber-400 flex-shrink-0" />
                <span>contact@fabianotelecom.cm</span>
              </div>
              <div className="flex items-start space-x-2.5">
                <Clock className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
                <span>{SITE_INFO.openingHours}</span>
              </div>
            </div>

            {/* Payment Logos Preview */}
            <div className="mt-5 pt-4 border-t border-slate-800">
              <p className="text-[11px] text-slate-400 mb-2">Paiements acceptés :</p>
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-yellow-400 text-yellow-950 font-black text-[10px] rounded">
                  MTN MoMo
                </span>
                <span className="px-2 py-1 bg-orange-600 text-white font-bold text-[10px] rounded">
                  Orange Money
                </span>
                <span className="px-2 py-1 bg-slate-800 text-slate-200 text-[10px] rounded border border-slate-700">
                  Cash Yaoundé
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Credits & Admin Access */}
        <div className="pt-8 mt-4 border-t border-slate-850 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} Fabiano Telecom - Yaoundé, Cameroun. Tous droits réservés.</p>
          <div className="flex items-center space-x-4">
            <Link href="/contact" className="hover:text-slate-300">
              Plan d'accès Avenue Kennedy
            </Link>
            <span>•</span>
            <Link
              href="/admin/login"
              className="text-slate-500 hover:text-amber-400 transition flex items-center space-x-1"
            >
              <Lock className="h-3 w-3" />
              <span>Espace Admin</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
