import React from "react";
import Link from "next/link";
import { HelpCircle, ChevronDown, MessageCircle } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export const metadata = {
  title: "Foire Aux Questions (FAQ) | Fabiano Telecom Yaoundé",
  description: "Réponses aux questions courantes sur l'achat, le paiement MoMo / Orange Money, l'expédition en région et la garantie chez Fabiano Telecom.",
};

const FAQS = [
  {
    q: "Où se trouve exactement la boutique Fabiano Telecom à Yaoundé ?",
    a: "Notre boutique est située sur l'Avenue Kennedy à Yaoundé, au cœur de l'artère centrale de la téléphonie. Vous pouvez venir nous rendre visite du lundi au samedi de 08h00 à 19h30 et le dimanche de 11h00 à 17h00.",
  },
  {
    q: "Vos smartphones sont-ils authentiques et neufs ?",
    a: "Absolument. 100% de nos téléphones neufs (iPhone, Samsung, Tecno, Infinix, itel, Xiaomi) sont livrés sous blister d'origine constructeur avec tous leurs accessoires et une facture d'achat avec cachet officiel. Nous proposons également des appareils reconditionnés premium (Grade A+) rigoureusement testés sur 30 points de contrôle.",
  },
  {
    q: "Comment payer par MTN MoMo ou Orange Money ?",
    a: "Lors de votre commande en ligne ou sur WhatsApp, choisissez MTN MoMo ou Orange Money. Notre numéro officiel (+237 6 95 35 66 40) vous sera affiché. Une fois le transfert effectué via *126# ou *150#, transmettez-nous la capture d'écran ou la référence du SMS pour validation instantanée.",
  },
  {
    q: "Comment se passe la livraison en dehors de Yaoundé (Douala, Bafoussam, Garoua...) ?",
    a: "Nous confions votre colis scellé et protégé à des agences de voyage de référence (Touristique Express, Buca Voyages, Finexs, Danay Express). Dès le dépôt en agence, nous vous envoyons la photo du bordereau avec le numéro de retrait sur votre WhatsApp. Vous récupérez votre colis à l'agence de votre ville sous 24h à 48h.",
  },
  {
    q: "Puis-je commander directement sans créer de compte sur le site ?",
    a: "Oui ! Vous pouvez commander en quelques clics sans inscription obligatoire, ou encore cliquer sur le bouton 'Commander sur WhatsApp' présent sur chaque fiche produit pour échanger directement avec un vendeur.",
  },
  {
    q: "Que faire si mon téléphone a un problème après l'achat ?",
    a: "Tous nos téléphones bénéficient d'une garantie écrite (jusqu'à 1 an ou 24 mois selon la marque). Si une panne technique survient sous 72h, nous procédons à un échange immédiat. Au-delà, notre service après-vente basé à l'Avenue Kennedy prend en charge la réparation ou l'acheminement vers le centre agréé constructeur.",
  },
];

export default function FAQPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex h-12 w-12 rounded-2xl bg-blue-100 text-blue-600 items-center justify-center mx-auto">
          <HelpCircle className="h-6 w-6" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Foire Aux Questions (FAQ)
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Tout ce que vous devez savoir pour commander en toute sérénité chez Fabiano Telecom.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 divide-y divide-slate-100">
        {FAQS.map((faq, index) => (
          <div key={index} className="py-5 first:pt-0 last:pb-0 space-y-2">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 flex items-start space-x-2">
              <span className="text-blue-600 font-black">Q :</span>
              <span>{faq.q}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-6">
              {faq.a}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-slate-950 text-white rounded-3xl p-8 text-center space-y-3">
        <h2 className="text-lg font-bold">Vous ne trouvez pas la réponse à votre question ?</h2>
        <p className="text-xs text-slate-400">Notre équipe est en ligne sur WhatsApp pour vous renseigner instantanément.</p>
        <div className="pt-2">
          <a
            href={SITE_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-2 rounded-xl bg-[#25D366] text-white px-5 py-3 text-xs font-bold shadow hover:bg-[#128C7E] transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Poser ma question sur WhatsApp (+237 6 95 35 66 40)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
