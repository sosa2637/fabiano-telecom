"use client";

import React, { useEffect, useState } from "react";
import { Settings, Save, CheckCircle, RefreshCw } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  async function loadSettings() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings");
      const d = await res.json();
      setSettings(d || {});
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (!res.ok) throw new Error("Erreur");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e) {
      alert("Erreur lors de l'enregistrement des paramètres.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Contenu & Paramètres de la Boutique
          </h1>
          <p className="text-xs text-slate-500">
            Coordonnées officielles, message d'annonce et informations publiques
          </p>
        </div>

        <button
          onClick={loadSettings}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Actualiser</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center space-x-2">
          <CheckCircle className="h-4 w-4" />
          <span>Paramètres enregistrés avec succès !</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="font-bold text-slate-700 block mb-1.5">Nom de la boutique</label>
            <input
              type="text"
              value={settings.SITE_NAME || "Fabiano Telecom"}
              onChange={(e) => handleChange("SITE_NAME", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold text-slate-900"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">Adresse physique officielle</label>
            <input
              type="text"
              value={settings.ADDRESS || "Avenue Kennedy, Yaoundé, Cameroun"}
              onChange={(e) => handleChange("ADDRESS", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">Numéro WhatsApp officiel</label>
            <input
              type="text"
              value={settings.WHATSAPP_NUMBER || "+237 6 95 35 66 40"}
              onChange={(e) => handleChange("WHATSAPP_NUMBER", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">Ligne téléphonique directe</label>
            <input
              type="text"
              value={settings.PHONE_NUMBER || "+237 6 95 35 66 40"}
              onChange={(e) => handleChange("PHONE_NUMBER", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">E-mail de contact</label>
            <input
              type="email"
              value={settings.EMAIL || "contact@fabianotelecom.cm"}
              onChange={(e) => handleChange("EMAIL", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">Frais de livraison par défaut Yaoundé (FCFA)</label>
            <input
              type="number"
              value={settings.DEFAULT_SHIPPING_FEE || "1500"}
              onChange={(e) => handleChange("DEFAULT_SHIPPING_FEE", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold text-slate-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="font-bold text-slate-700 block mb-1.5">Message du bandeau supérieur (Annonces & Promotions)</label>
            <textarea
              rows={2}
              value={settings.ANNOUNCEMENT_BAR || ""}
              onChange={(e) => handleChange("ANNOUNCEMENT_BAR", e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900"
            ></textarea>
          </div>
        </div>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div><h2 className="text-base font-black text-slate-900">Conditions commerciales & service après-vente</h2><p className="mt-1 text-xs leading-5 text-slate-500">Ces informations seront affichées sur la page publique « Retours & garanties ». Renseignez uniquement les conditions réellement appliquées par la boutique.</p></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><label className="mb-1.5 block font-bold text-slate-700">Conditions de retour</label><textarea rows={3} value={settings.RETURN_POLICY || ""} onChange={(e) => handleChange("RETURN_POLICY", e.target.value)} placeholder="Délai, état exigé et justificatifs…" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900" /></div>
            <div><label className="mb-1.5 block font-bold text-slate-700">Conditions de remplacement</label><textarea rows={3} value={settings.REPLACEMENT_POLICY || ""} onChange={(e) => handleChange("REPLACEMENT_POLICY", e.target.value)} placeholder="Cas acceptés et procédure…" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900" /></div>
            <div><label className="mb-1.5 block font-bold text-slate-700">Conditions de remboursement</label><textarea rows={3} value={settings.REFUND_POLICY || ""} onChange={(e) => handleChange("REFUND_POLICY", e.target.value)} placeholder="Situations et modalités…" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900" /></div>
            <div><label className="mb-1.5 block font-bold text-slate-700">Conditions de garantie</label><textarea rows={3} value={settings.WARRANTY_POLICY || ""} onChange={(e) => handleChange("WARRANTY_POLICY", e.target.value)} placeholder="Couverture, durée et exclusions…" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900" /></div>
            <div className="sm:col-span-2"><label className="mb-1.5 block font-bold text-slate-700">Politique de troc / reprise</label><textarea rows={3} value={settings.TRADE_IN_POLICY || ""} onChange={(e) => handleChange("TRADE_IN_POLICY", e.target.value)} placeholder="Appareils repris, évaluation, valeur et complément éventuel…" className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-900" /></div>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">Ces textes seront visibles par les clients. Vérifiez leur exactitude avant de les publier.</div>
        </section>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center space-x-2 shadow-md transition disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Enregistrement..." : "Enregistrer les modifications"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
