import React from "react";
import Link from "next/link";
import { Truck, CheckCircle, MapPin, Clock, ShieldCheck, MessageCircle } from "lucide-react";
import { CAMEROON_CITIES, SITE_INFO } from "@/lib/constants";

export const metadata = {
  title: "Conditions et Tarifs de Livraison au Cameroun | Fabiano Telecom",
  description: "Découvrez les modalités de livraison express à Yaoundé et d'expédition dans les 10 régions du Cameroun avec Fabiano Telecom.",
};

export default function ShippingPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Service Logistique National
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Livraison & Expédition Cameroun
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Un système d'acheminement sécurisé, rapide et transparent pour recevoir vos smartphones et accessoires partout au Cameroun.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-8 text-xs sm:text-sm text-slate-700 leading-relaxed">
        {/* Section 1: Yaoundé */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-orange-600" />
            <span>1. Retrait et Livraison dans la ville de Yaoundé</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <strong className="text-slate-900 block font-bold">Retrait direct en boutique (Gratuit)</strong>
              <p className="text-xs text-slate-600">
                Venez récupérer votre commande à notre comptoir situé Avenue Kennedy, Yaoundé. Aucun frais de livraison. Possibilité de tester l'appareil sur place.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <strong className="text-slate-900 block font-bold">Coursier Express Moto (1 500 FCFA)</strong>
              <p className="text-xs text-slate-600">
                Livraison rapide à votre domicile ou bureau (Bastos, Omnisports, Biyem-Assi, Mendong, Nlongkak, Odza, etc.) sous 1h à 4h après validation.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: 10 Regions */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <Truck className="h-5 w-5 text-blue-600" />
            <span>2. Expédition Sécurisée dans les 10 Régions du Cameroun</span>
          </h2>
          <p>
            Pour nos clients situés en dehors de Yaoundé, nous collaborons avec les agences de voyage et messageries les plus sérieuses du Cameroun :
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>Littoral (Douala, Edéa) :</strong> Expédition sous 24h via Buca Voyages ou Finexs Voyages (3 000 FCFA).</li>
            <li><strong>Ouest (Bafoussam, Dschang, Foumban) :</strong> Expédition sous 24h via agences partenaires (3 000 FCFA).</li>
            <li><strong>Sud-Ouest & Nord-Ouest (Buea, Limbé, Bamenda) :</strong> Expédition sous 24h à 48h (3 500 FCFA à 4 000 FCFA).</li>
            <li><strong>Sud & Est (Kribi, Ebolowa, Bertoua) :</strong> Expédition sous 24h à 48h (3 000 FCFA à 4 000 FCFA).</li>
            <li><strong>Grand Nord (Ngaoundéré, Garoua, Maroua) :</strong> Expédition Touristique Express ou Danay en 24h-48h (4 500 FCFA à 5 000 FCFA).</li>
          </ul>
        </div>

        {/* Section 3: Package Security */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <span>3. Sécurité des Colis & Numéro de Bordereau</span>
          </h2>
          <p>
            Tous les colis expédiés par Fabiano Telecom sont protégés par du plastique à bulles anti-chocs et scellés avec un ruban de garantie infalsifiable. Dès le dépôt en agence :
          </p>
          <ol className="list-decimal pl-5 space-y-1 text-xs">
            <li>Une photo du colis et du bordereau de transport vous est envoyée sur WhatsApp.</li>
            <li>Le numéro de suivi est enregistré sur votre espace de suivi de commande en ligne.</li>
            <li>Vous êtes notifié(e) par SMS ou appel dès l'arrivée du colis à l'agence de destination.</li>
          </ol>
        </div>

        {/* Section 4: Cities Table */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h3 className="font-bold text-slate-900">Grille Tarifaire Indicative</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-xl overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-bold">
                <tr>
                  <th className="p-2.5">Ville / Région</th>
                  <th className="p-2.5">Mode d'expédition</th>
                  <th className="p-2.5">Frais estimatifs</th>
                  <th className="p-2.5">Délai estimé</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CAMEROON_CITIES.map((c) => (
                  <tr key={c.name} className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-900">{c.name} ({c.region})</td>
                    <td className="p-2.5 text-slate-600">{c.name === "Yaoundé" ? "Coursier / Retrait" : "Agence Partenaire"}</td>
                    <td className="p-2.5 font-bold text-blue-600">{c.deliveryFee === 0 ? "Gratuit" : `${c.deliveryFee} FCFA`}</td>
                    <td className="p-2.5 text-slate-500">{c.estimatedHours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">Besoin d'une livraison urgente ?</span>
          <a
            href={SITE_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#25D366] text-white px-4 py-2 text-xs font-bold hover:bg-[#128C7E] transition flex items-center space-x-1.5"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Contacter le service livraison</span>
          </a>
        </div>
      </div>
    </div>
  );
}
