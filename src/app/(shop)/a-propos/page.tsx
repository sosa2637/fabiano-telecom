import React from "react";
import Link from "next/link";
import { Smartphone, ShieldCheck, MapPin, Award, Users, CheckCircle } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export const metadata = {
  title: "À Propos de Fabiano Telecom | Boutique Avenue Kennedy, Yaoundé",
  description: "Découvrez l'histoire de Fabiano Telecom, votre partenaire de confiance en téléphonie mobile et accessoires au cœur de Yaoundé (Avenue Kennedy), Cameroun.",
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Title */}
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Notre histoire & engagement
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          À Propos de Fabiano Telecom
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Votre spécialiste agréé en vente de smartphones certifiés, accessoires officiels et services mobiles à Yaoundé et dans tout le Cameroun.
        </p>
      </div>

      {/* Boutique Photo Spotlight */}
      <div className="rounded-3xl overflow-hidden shadow-xl border border-slate-200 relative aspect-video bg-slate-900">
        <img
          src="/images/boutique-fabiano.jpg"
          alt="Boutique Fabiano Telecom Avenue Kennedy"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-6 sm:p-8">
          <div className="text-white">
            <p className="text-lg font-black">Fabiano Telecom au comptoir Avenue Kennedy</p>
            <p className="text-xs text-slate-300">Accueil personnalisé, test complet avant achat et garantie écrite.</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900">Une présence incontournable à Avenue Kennedy</h2>
        <p>
          Implantée sur la prestigieuse <strong>Avenue Kennedy</strong>, l'épicentre historique de la téléphonie et des nouvelles technologies à Yaoundé, la boutique <strong>Fabiano Telecom</strong> s'est imposée comme une référence de confiance auprès des particuliers, professionnels et revendeurs camerounais.
        </p>
        <p>
          Face à la prolifération des appareils contrefaits ou bloqués sur le marché local, notre mission fondatrice est simple : <strong>garantir l'authenticité absolue de chaque appareil vendu</strong>. Tous nos smartphones neufs sont vendus sous scellé d'origine constructeur, compatibles avec l'ensemble des réseaux camerounais (MTN, Orange, Camtel), avec facture en règle.
        </p>

        <h3 className="text-lg font-bold text-slate-900 pt-2">Nos 4 Piliers d'Excellence</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
            <p className="font-bold text-slate-900 flex items-center space-x-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Authenticité & Garantie Écrite</span>
            </p>
            <p className="text-xs text-slate-600">
              Jusqu'à 1 an ou 24 mois de garantie constructeur sur nos téléphones neufs et reconditionnés testés.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
            <p className="font-bold text-slate-900 flex items-center space-x-1.5">
              <Award className="h-4 w-4 text-blue-600" />
              <span>Prix Compétitifs en FCFA</span>
            </p>
            <p className="text-xs text-slate-600">
              Des tarifs transparents, adaptés au pouvoir d'achat local sans intermédiaire superflu.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
            <p className="font-bold text-slate-900 flex items-center space-x-1.5">
              <MapPin className="h-4 w-4 text-orange-600" />
              <span>Boutique Physique & SAV</span>
            </p>
            <p className="text-xs text-slate-600">
              Pignon sur rue à Avenue Kennedy pour vos retraits, tests, conseils et service après-vente.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5">
            <p className="font-bold text-slate-900 flex items-center space-x-1.5">
              <Users className="h-4 w-4 text-purple-600" />
              <span>Accompagnement 7j/7 sur WhatsApp</span>
            </p>
            <p className="text-xs text-slate-600">
              Une assistance client humaine, courtoise et disponible en direct pour toutes vos questions.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs font-semibold text-slate-500">
            Une question ? Passez nous voir à l'Avenue Kennedy ou écrivez-nous.
          </p>
          <a
            href={SITE_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#25D366] text-white px-5 py-2.5 text-xs font-bold shadow hover:bg-[#128C7E] transition"
          >
            Discuter sur WhatsApp (+237 6 95 35 66 40)
          </a>
        </div>
      </div>
    </div>
  );
}
