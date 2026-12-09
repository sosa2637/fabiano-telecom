"use client";

import { useEffect, useState } from "react";
import { Users, Plus, RefreshCw, Store, PackageCheck, Clock3 } from "lucide-react";

const money = (v: number | null) => v == null ? "Prix à confirmer" : new Intl.NumberFormat("fr-FR").format(v) + " FCFA";
const statusLabel: Record<string, string> = { AVAILABLE: "Disponible confirmé", OUT_OF_STOCK: "Indisponible", TO_CONFIRM: "À confirmer" };

export default function PartnersPage() {
  const [data, setData] = useState<any>({ partners: [], products: [], offers: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [partner, setPartner] = useState({ name: "", contactName: "", phone: "", whatsapp: "", address: "" });
  const [offer, setOffer] = useState({ partnerId: "", productId: "", price: "", quantityReported: "", condition: "Neuf", availability: "TO_CONFIRM", notes: "" });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/partners");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Chargement impossible");
      setData(json);
      if (!offer.partnerId && json.partners[0]) setOffer((v: any) => ({ ...v, partnerId: json.partners[0].id }));
      if (!offer.productId && json.products[0]) setOffer((v: any) => ({ ...v, productId: json.products[0].id }));
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function submit(action: string, payload: any) {
    setSaving(true); setError("");
    try {
      const res = await fetch("/api/admin/partners", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...payload }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Enregistrement impossible");
      if (action === "create_partner") setPartner({ name: "", contactName: "", phone: "", whatsapp: "", address: "" });
      else setOffer(v => ({ ...v, price: "", quantityReported: "", notes: "", availability: "TO_CONFIRM" }));
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setSaving(false); }
  }

  async function verify(id: string, availability: string) {
    setError("");
    const res = await fetch("/api/admin/partners", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, availability }) });
    if (!res.ok) { const j = await res.json(); setError(j.error || "Erreur"); return; }
    await load();
  }

  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-black text-slate-900">Réseau de partenaires</h1><p className="text-sm text-slate-500">Référencer les commerçants voisins et confirmer leurs disponibilités.</p></div>
      <button onClick={load} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold"><RefreshCw className="h-4 w-4"/> Actualiser</button>
    </header>
    {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    <div className="grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border bg-white p-4"><Users className="mb-2 h-5 w-5 text-blue-600"/><p className="text-2xl font-black">{data.partners.length}</p><p className="text-xs text-slate-500">Partenaires actifs</p></div>
      <div className="rounded-2xl border bg-white p-4"><Store className="mb-2 h-5 w-5 text-emerald-600"/><p className="text-2xl font-black">{data.offers.filter((o: any) => o.availability === "AVAILABLE").length}</p><p className="text-xs text-slate-500">Offres confirmées disponibles</p></div>
      <div className="rounded-2xl border bg-white p-4"><Clock3 className="mb-2 h-5 w-5 text-amber-600"/><p className="text-2xl font-black">{data.offers.filter((o: any) => o.availability === "TO_CONFIRM").length}</p><p className="text-xs text-slate-500">Offres à confirmer</p></div>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <form onSubmit={e => { e.preventDefault(); submit("create_partner", partner); }} className="space-y-3 rounded-2xl border bg-white p-5">
        <h2 className="font-bold">Ajouter un commerçant partenaire</h2>
        <input required placeholder="Nom du commerce *" value={partner.name} onChange={e => setPartner({...partner, name:e.target.value})} className="w-full rounded-xl border p-3 text-sm"/>
        <input placeholder="Nom du contact" value={partner.contactName} onChange={e => setPartner({...partner, contactName:e.target.value})} className="w-full rounded-xl border p-3 text-sm"/>
        <div className="grid grid-cols-2 gap-2"><input placeholder="Téléphone" value={partner.phone} onChange={e => setPartner({...partner, phone:e.target.value})} className="min-w-0 rounded-xl border p-3 text-sm"/><input placeholder="WhatsApp" value={partner.whatsapp} onChange={e => setPartner({...partner, whatsapp:e.target.value})} className="min-w-0 rounded-xl border p-3 text-sm"/></div>
        <input placeholder="Adresse / boutique" value={partner.address} onChange={e => setPartner({...partner, address:e.target.value})} className="w-full rounded-xl border p-3 text-sm"/>
        <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Plus className="h-4 w-4"/> Ajouter le partenaire</button>
      </form>
      <form onSubmit={e => { e.preventDefault(); submit("create_offer", offer); }} className="space-y-3 rounded-2xl border bg-white p-5">
        <h2 className="font-bold">Enregistrer une offre partenaire</h2>
        <select required value={offer.partnerId} onChange={e => setOffer({...offer, partnerId:e.target.value})} className="w-full rounded-xl border p-3 text-sm"><option value="">Choisir un partenaire</option>{data.partners.map((p:any)=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <select required value={offer.productId} onChange={e => setOffer({...offer, productId:e.target.value})} className="w-full rounded-xl border p-3 text-sm"><option value="">Choisir un produit du catalogue</option>{data.products.map((p:any)=><option key={p.id} value={p.id}>{p.name} · {p.sku}</option>)}</select>
        <div className="grid grid-cols-2 gap-2"><input type="number" min="0" placeholder="Prix FCFA (facultatif)" value={offer.price} onChange={e => setOffer({...offer, price:e.target.value})} className="min-w-0 rounded-xl border p-3 text-sm"/><input type="number" min="0" placeholder="Quantité annoncée" value={offer.quantityReported} onChange={e => setOffer({...offer, quantityReported:e.target.value})} className="min-w-0 rounded-xl border p-3 text-sm"/></div>
        <select value={offer.availability} onChange={e => setOffer({...offer, availability:e.target.value})} className="w-full rounded-xl border p-3 text-sm"><option value="TO_CONFIRM">À confirmer (par défaut)</option><option value="AVAILABLE">Disponible confirmé</option><option value="OUT_OF_STOCK">Indisponible</option></select>
        <textarea placeholder="Notes / conditions / référence partenaire" value={offer.notes} onChange={e => setOffer({...offer, notes:e.target.value})} className="w-full rounded-xl border p-3 text-sm"/>
        <button disabled={saving || !data.partners.length || !data.products.length} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"><Plus className="h-4 w-4"/> Enregistrer l'offre</button>
      </form>
    </div>
    <section className="overflow-hidden rounded-2xl border bg-white">
      <div className="border-b p-4"><h2 className="font-bold">Offres des partenaires</h2><p className="text-xs text-slate-500">La quantité indiquée est déclarative et ne modifie jamais le stock Fabiano.</p></div>
      {loading ? <p className="p-6 text-sm text-slate-500">Chargement…</p> : data.offers.length === 0 ? <p className="p-6 text-sm text-slate-500">Aucune offre enregistrée pour le moment.</p> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs text-slate-500"><tr><th className="p-3">Produit</th><th className="p-3">Partenaire</th><th className="p-3">Prix</th><th className="p-3">Qté annoncée</th><th className="p-3">Disponibilité</th><th className="p-3">Vérification</th></tr></thead><tbody className="divide-y">{data.offers.map((o:any)=><tr key={o.id}><td className="p-3 font-semibold">{o.product.name}<p className="text-xs text-slate-400">{o.product.sku}</p></td><td className="p-3">{o.partner.name}<p className="text-xs text-slate-400">{o.partner.phone || o.partner.whatsapp || "Contact non renseigné"}</p></td><td className="p-3">{money(o.price)}</td><td className="p-3">{o.quantityReported ?? "—"}</td><td className="p-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{statusLabel[o.availability]}</span></td><td className="p-3"><p className="mb-2 text-xs text-slate-500">{o.lastVerifiedAt ? new Date(o.lastVerifiedAt).toLocaleString("fr-FR") : "Jamais vérifiée"}</p><select value={o.availability} onChange={e => verify(o.id,e.target.value)} className="rounded-lg border p-1.5 text-xs"><option value="TO_CONFIRM">À confirmer</option><option value="AVAILABLE">Confirmer disponible</option><option value="OUT_OF_STOCK">Indisponible</option></select></td></tr>)}</tbody></table></div>}
    </section>
    <div className="rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900"><PackageCheck className="mr-1 inline h-4 w-4"/> Une offre confirmée est horodatée. Il faut recontacter le partenaire avant toute vente si l'information est ancienne. Ces offres ne réservent pas le produit et ne décrémentent pas son stock.</div>
  </div>;
}
