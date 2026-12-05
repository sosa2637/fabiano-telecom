import React from "react";
import Link from "next/link";
import { ShieldCheck, RotateCcw, AlertTriangle, CheckCircle, FileText } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export const metadata = {
  title: "Garantie & Politique de Retour | Fabiano Telecom Yaoundé",
  description: "Conditions de garantie constructeur et boutique jusqu'à 24 mois, SAV local et politique de retour chez Fabiano Telecom Avenue Kennedy.",
};

export default function WarrantyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Achetez l'esprit tranquille
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Garantie & Service Après-Vente (SAV)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Chez Fabiano Telecom, chaque téléphone et accessoire vendu bénéficie d'une garantie claire et d'une prise en charge directe à notre boutique de Yaoundé.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <span>1. Durée et Couverture de la Garantie</span>
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>Smartphones neufs (Apple, Samsung, Tecno, Infinix, itel, Xiaomi) :</strong> Garantie constructeur de 12 à 24 mois avec accès aux centres de service agréés (Carlcare, Samsung Service Center, etc.).</li>
            <li><strong>Smartphones reconditionnés certifiés (Grade A+) :</strong> Garantie commerciale Fabiano Telecom de 6 mois pièces et main-d'œuvre.</li>
            <li><strong>Accessoires d'origine (Chargeurs, écouteurs, câbles) :</strong> Garantie de 3 à 12 mois contre tout dysfonctionnement technique.</li>
          </ul>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <FileText className="h-5 w-5 text-blue-600" />
            <span>2. La Facture avec Cachet Officiel</span>
          </h2>
          <p>
            Chaque achat donne lieu à la délivrance d'une facture détaillée portant le numéro IMEI unique de votre téléphone, la date d'achat et le cachet commercial de Fabiano Telecom. Conservez précieusement ce document qui fait foi pour toute prise en charge sous garantie.
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <RotateCcw className="h-5 w-5 text-orange-600" />
            <span>3. Droit d'Échange & Remplacement sous 72h</span>
          </h2>
          <p>
            En cas de panne matérielle avérée constatée dès le déballage ou dans les 72 heures suivant la réception de votre commande, Fabiano Telecom procède au remplacement immédiat de votre appareil par un modèle identique neuf, sous réserve de la restitution de la boîte complète et de tous ses accessoires d'origine.
          </p>
        </div>

        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2 text-rose-700">
            <AlertTriangle className="h-5 w-5 text-rose-600" />
            <span>4. Exclusions de Garantie</span>
          </h2>
          <p className="text-xs">
            Comme le prévoient les normes constructeurs internationales, la garantie ne couvre pas :
          </p>
          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-600">
            <li>La casse d'écran consécutive à une chute ou un choc mécanique violent.</li>
            <li>L'oxydation due à une immersion dans un liquide (eau, transpiration excessive).</li>
            <li>Les surtensions électriques causées par un chargeur non certifié ou une foudre.</li>
            <li>Toute tentative de déblocage illégal ou de modification du système d'exploitation (root / jailbreak non autorisé).</li>
          </ul>
        </div>

        <div className="pt-4 border-t border-slate-100 text-center space-y-2">
          <p className="font-bold text-slate-900 text-xs">Un problème technique sur un appareil acheté chez nous ?</p>
          <p className="text-xs text-slate-500">Contactez directement notre technicien SAV sur WhatsApp ou passez à la boutique Avenue Kennedy.</p>
          <a
            href={SITE_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 rounded-xl bg-blue-600 text-white px-5 py-2.5 text-xs font-bold hover:bg-blue-700 transition"
          >
            <span>Assistance SAV WhatsApp (+237 6 95 35 66 40)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
