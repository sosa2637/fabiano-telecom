import React from "react";
import { ShieldCheck, RotateCcw, RefreshCw, Smartphone, MessageCircle } from "lucide-react";
import { SITE_INFO } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Retours, échanges & garanties | Fabiano Telecom Yaoundé",
  description: "Conditions de retour, remplacement, remboursement, garantie et troc chez Fabiano Telecom à Yaoundé.",
};

export default async function WarrantyPage() {
  const rows = await prisma.settings.findMany({
    where: { key: { in: ["RETURN_POLICY", "REPLACEMENT_POLICY", "REFUND_POLICY", "WARRANTY_POLICY", "TRADE_IN_POLICY"] } },
  });
  const policies = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const fallback = "Veuillez contacter la boutique pour connaître les conditions applicables.";
  const sections = [
    { key: "RETURN_POLICY", title: "Retour", icon: RotateCcw, text: policies.RETURN_POLICY || fallback },
    { key: "REPLACEMENT_POLICY", title: "Remplacement", icon: RefreshCw, text: policies.REPLACEMENT_POLICY || fallback },
    { key: "REFUND_POLICY", title: "Remboursement", icon: Smartphone, text: policies.REFUND_POLICY || fallback },
    { key: "WARRANTY_POLICY", title: "Garantie", icon: ShieldCheck, text: policies.WARRANTY_POLICY || fallback },
    { key: "TRADE_IN_POLICY", title: "Troc / reprise", icon: RefreshCw, text: policies.TRADE_IN_POLICY || fallback },
  ];
  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-3 text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Acheter en toute confiance</span>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Retours, remplacement & remboursement</h1>
        <p className="mx-auto max-w-2xl text-sm leading-6 text-slate-600">Les conditions publiées ici sont gérées par la boutique et peuvent être précisées selon le produit et la vente.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ key, title, icon: Icon, text }) => (
          <div key={key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Icon className="h-6 w-6 text-blue-600" />
            <h2 className="mt-3 font-bold text-slate-900">{title}</h2>
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-600">{text}</p>
          </div>
        ))}
      </div>
      <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 text-sm leading-6 text-slate-700 sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">L’état de nos téléphones</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Neuf scellé :</strong> boîte et scellés d’origine non ouverts.</li>
          <li><strong>Neuf en boîte ouverte :</strong> emballage déjà ouvert, état et contenu à vérifier avec la boutique.</li>
          <li><strong>En bon état :</strong> état réel présenté et vérifié avant l’achat.</li>
        </ul>
        <p className="text-xs text-slate-500">L’état et la garantie propres à chaque référence sont indiqués sur sa fiche produit. Faites confirmer les modalités applicables avant le règlement.</p>
      </div>
      <div className="space-y-2 text-center">
        <p className="font-bold text-slate-900">Une question sur un téléphone ou un troc ?</p>
        <p className="text-sm text-slate-500">Écrivez à l’équipe ou passez à la boutique Avenue Kennedy, Yaoundé.</p>
        <a href={SITE_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"><MessageCircle className="h-4 w-4" /> Contacter Fabiano Telecom</a>
      </div>
    </div>
  );
}
