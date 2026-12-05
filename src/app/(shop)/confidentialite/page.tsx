import React from "react";

export const metadata = {
  title: "Politique de Confidentialité | Fabiano Telecom Yaoundé",
  description: "Protection de vos données personnelles et respect de votre vie privée chez Fabiano Telecom Avenue Kennedy, Yaoundé.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Politique de Confidentialité
        </h1>
        <p className="text-xs text-slate-500">
          Dernière mise à jour : {new Date().getFullYear()} - Fabiano Telecom, Yaoundé.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">1. Collecte des Données Personnelles</h2>
          <p>
            Fabiano Telecom collecte uniquement les données strictement nécessaires au traitement de vos commandes et livraisons : nom, prénom, numéro de téléphone, numéro WhatsApp, ville, quartier et adresse de livraison.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">2. Utilisation des Données</h2>
          <p>Vos informations sont exclusivement destinées aux fins suivantes :</p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li>Validation et confirmation de votre commande.</li>
            <li>Communication du numéro de suivi de colis et bordereau d'agence par WhatsApp ou SMS.</li>
            <li>Établissement de votre facture d'achat et bon de garantie.</li>
            <li>Prise de contact par nos coursiers pour la livraison à domicile ou au bureau.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">3. Non-Divulgation à des Tiers</h2>
          <p>
            Fabiano Telecom s'engage formellement à ne jamais vendre, louer ou céder vos données personnelles à des tiers à des fins publicitaires. Seuls nos transporteurs partenaires agréés (Buca Voyages, Touristique Express, coursiers dédiés) reçoivent votre numéro de téléphone et ville afin de vous remettre votre colis.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">4. Sécurité des Informations</h2>
          <p>
            Notre plateforme web applique les protocoles de chiffrement HTTPS et de protection des bases de données les plus rigoureux pour préserver l'intégrité et la confidentialité de vos informations.
          </p>
        </section>
      </div>
    </div>
  );
}
