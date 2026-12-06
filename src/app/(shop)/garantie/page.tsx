import React from "react";
import { ShieldCheck, RotateCcw, RefreshCw, Smartphone, MessageCircle } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";

export const metadata = {
  title: "Retours, échanges & garanties | Fabiano Telecom Yaoundé",
  description: "Découvrez les possibilités de retour, remplacement, remboursement et troc chez Fabiano Telecom à Yaoundé. Conditions confirmées lors de l'achat.",
};

export default function WarrantyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Acheter en toute confiance</span>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Retours, remplacement & remboursement</h1>
        <p className="mx-auto max-w-2xl text-sm leading-6 text-slate-600">Chez Fabiano Telecom, nous vous accompagnons après votre achat. Les solutions applicables et leurs conditions sont expliquées clairement par la boutique avant la validation de la vente.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><RotateCcw className="h-6 w-6 text-blue-600" /><h2 className="mt-3 font-bold text-slate-900">Retour</h2><p className="mt-1 text-sm leading-6 text-slate-600">Une possibilité de retour est proposée. Contactez la boutique pour connaître le délai, l’état requis de l’appareil et les justificatifs à présenter.</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><RefreshCw className="h-6 w-6 text-emerald-600" /><h2 className="mt-3 font-bold text-slate-900">Remplacement ou remboursement</h2><p className="mt-1 text-sm leading-6 text-slate-600">Selon la situation et les conditions convenues à l’achat, la boutique peut proposer un remplacement ou un remboursement.</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Smartphone className="h-6 w-6 text-orange-600" /><h2 className="mt-3 font-bold text-slate-900">Troc de téléphone</h2><p className="mt-1 text-sm leading-6 text-slate-600">Vous pouvez proposer votre ancien téléphone en échange d’un autre appareil. Le modèle, l’état et la valeur de reprise sont évalués par la boutique.</p></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><ShieldCheck className="h-6 w-6 text-violet-600" /><h2 className="mt-3 font-bold text-slate-900">Garantie</h2><p className="mt-1 text-sm leading-6 text-slate-600">La garantie et sa durée dépendent du téléphone, de son état et des conditions annoncées au moment de la vente. Demandez-les et faites-les préciser sur votre preuve d’achat.</p></div>
      </div>
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 text-sm leading-6 text-slate-700 sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">L’état de nos téléphones</h2>
        <p>Selon les références proposées, les téléphones peuvent être :</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Neufs scellés :</strong> boîte et scellés d’origine non ouverts.</li>
          <li><strong>Neufs en boîte ouverte :</strong> emballage déjà ouvert, état et contenu à vérifier avec la boutique.</li>
          <li><strong>En bon état :</strong> appareil d’occasion ou remis en état, avec son état réel présenté avant l’achat.</li>
        </ul>
        <p className="text-xs text-slate-500">L’état exact est celui annoncé pour chaque appareil. Nous vous recommandons de vérifier le téléphone, ses fonctions et ses accessoires avec le vendeur avant de régler.</p>
        <div className="border-t border-slate-200 pt-4"><h3 className="font-bold text-slate-900">Avant de conclure votre achat</h3><p>Faites confirmer par écrit le prix, l’état, les accessoires inclus, la durée de garantie et les modalités de retour, de remplacement ou de remboursement applicables à votre appareil.</p></div>
      </div>
      <div className="space-y-2 text-center"><p className="font-bold text-slate-900">Une question sur un téléphone ou un troc ?</p><p className="text-sm text-slate-500">Écrivez à l’équipe ou passez à la boutique Avenue Kennedy, Yaoundé.</p><a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"><MessageCircle className="h-4 w-4" /> Contacter Fabiano Telecom</a></div>
    </div>
  );
}
