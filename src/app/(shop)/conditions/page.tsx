import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Conditions Générales de Vente (CGV) | Fabiano Telecom",
  description: "Conditions générales de vente et d'utilisation du site e-commerce de Fabiano Telecom Avenue Kennedy, Yaoundé, Cameroun.",
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Conditions Générales de Vente
        </h1>
        <p className="text-xs text-slate-500">
          En vigueur au Cameroun - Boutique Fabiano Telecom, Avenue Kennedy, Yaoundé.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 1 - Objet</h2>
          <p>
            Les présentes Conditions Générales de Vente (CGV) régissent l'ensemble des transactions de vente de smartphones, téléphones portables et accessoires électroniques conclues entre la boutique commerciale Fabiano Telecom, située Avenue Kennedy à Yaoundé (Cameroun), et ses clients, que les commandes soient passées en boutique, sur le présent site internet ou via l'application WhatsApp officielle (+237 6 95 35 66 40).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 2 - Prix et Devise</h2>
          <p>
            Tous les prix affichés sur le site sont exprimés en Francs CFA (XAF) et sont nets. Fabiano Telecom se réserve le droit de modifier ses prix à tout moment en fonction de l'évolution des cours d'approvisionnement et des arrivages internationaux, tout en garantissant au client l'application du tarif en vigueur au moment de l'enregistrement de sa commande.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 3 - Modalités de Paiement</h2>
          <p>Les modes de paiement reconnus et acceptés sont :</p>
          <ul className="list-disc pl-5 space-y-1 text-xs">
            <li><strong>MTN Mobile Money (MoMo) :</strong> Transfert direct au numéro officiel de la boutique (*126#).</li>
            <li><strong>Orange Money Cameroun :</strong> Paiement sécurisé marchand (*150#).</li>
            <li><strong>Espèces en boutique ou à la livraison :</strong> Paiement au comptoir Avenue Kennedy ou lors de la remise par le coursier (Yaoundé).</li>
            <li><strong>Virement bancaire :</strong> Pour les entreprises et achats groupés.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 4 - Livraison et Délais</h2>
          <p>
            Les commandes destinées à Yaoundé sont livrées en 1h à 4h ouvrées. Pour les 9 autres régions du Cameroun, l'expédition s'effectue via les agences de transport agréées (Touristique Express, Buca Voyages, etc.) sous 24h à 48h. Le numéro de bordereau est communiqué dès expédition.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900">Article 5 - Litiges et Droit Applicable</h2>
          <p>
            Les présentes conditions sont soumises au droit camerounais et aux règles de l'OHADA relatives au commerce électronique. En cas de contestation, les parties s'engagent à privilégier une solution amiable avant tout recours judiciaire auprès des juridictions compétentes de Yaoundé.
          </p>
        </section>
      </div>
    </div>
  );
}
