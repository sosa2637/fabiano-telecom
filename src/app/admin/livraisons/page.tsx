"use client";

import React, { useEffect, useState } from "react";
import { Truck, Plus, RefreshCw, MapPin, Building, X } from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";

export default function AdminDeliveriesPage() {
  const [zones, setZones] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [zoneModal, setZoneModal] = useState(false);
  const [companyModal, setCompanyModal] = useState(false);

  // Form states
  const [zoneName, setZoneName] = useState("");
  const [zoneRegion, setZoneRegion] = useState("Centre");
  const [zoneCities, setZoneCities] = useState("");
  const [zoneFee, setZoneFee] = useState("1500");
  const [zoneHours, setZoneHours] = useState("2h à 4h");

  const [compName, setCompName] = useState("");
  const [compPhone, setCompPhone] = useState("");
  const [compContact, setCompContact] = useState("");
  const [compAddress, setCompAddress] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/deliveries");
      const d = await res.json();
      setZones(d.zones || []);
      setCompanies(d.shippingCompanies || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/admin/deliveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ZONE",
          data: {
            name: zoneName,
            region: zoneRegion,
            cities: zoneCities,
            fee: parseFloat(zoneFee),
            estimatedHours: zoneHours,
          },
        }),
      });
      setZoneModal(false);
      loadData();
    } catch (e) {
      alert("Erreur lors de la création de la zone.");
    }
  };

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/admin/deliveries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "COMPANY",
          data: {
            name: compName,
            phone: compPhone,
            contactPerson: compContact,
            address: compAddress,
          },
        }),
      });
      setCompanyModal(false);
      loadData();
    } catch (e) {
      alert("Erreur lors de l'ajout du transporteur.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Logistique & Zones d'Expédition
          </h1>
          <p className="text-xs text-slate-500">
            Configuration des frais de livraison par région et agences partenaires
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Actualiser</span>
        </button>
      </div>

      {/* ZONES TABLE */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-orange-600" />
            <span>Zones & Tarifs de Livraison (Cameroun)</span>
          </h2>
          <button
            onClick={() => setZoneModal(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Ajouter une Zone</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Zone</th>
                <th className="py-2.5 px-3">Région</th>
                <th className="py-2.5 px-3">Villes couvertes</th>
                <th className="py-2.5 px-3">Frais FCFA</th>
                <th className="py-2.5 px-3">Délai estimé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {zones.map((z) => (
                <tr key={z.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold text-slate-900">{z.name}</td>
                  <td className="py-3 px-3 text-slate-600">{z.region}</td>
                  <td className="py-3 px-3 text-slate-500 max-w-xs truncate">{z.cities}</td>
                  <td className="py-3 px-3 font-black text-blue-600">
                    {z.fee === 0 ? "Gratuit" : formatFCFA(z.fee)}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{z.estimatedHours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SHIPPING CARRIERS TABLE */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Truck className="h-4 w-4 text-blue-600" />
            <span>Agences de Voyage & Transporteurs Partenaires</span>
          </h2>
          <button
            onClick={() => setCompanyModal(true)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Ajouter une Agence</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Agence</th>
                <th className="py-2.5 px-3">Contact</th>
                <th className="py-2.5 px-3">Téléphone</th>
                <th className="py-2.5 px-3">Adresse / Guichet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {companies.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 font-bold text-slate-900">{c.name}</td>
                  <td className="py-3 px-3 text-slate-600">{c.contactPerson || "Guichet fret"}</td>
                  <td className="py-3 px-3 font-mono text-slate-700">{c.phone || "N/A"}</td>
                  <td className="py-3 px-3 text-slate-500">{c.address || "Yaoundé"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ZONE MODAL */}
      {zoneModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">Ajouter une Zone de Livraison</h3>
              <button onClick={() => setZoneModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateZone} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nom de la zone *</label>
                <input
                  type="text"
                  required
                  value={zoneName}
                  onChange={(e) => setZoneName(e.target.value)}
                  placeholder="Ex: Sud (Kribi, Ebolowa)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Région</label>
                <input
                  type="text"
                  required
                  value={zoneRegion}
                  onChange={(e) => setZoneRegion(e.target.value)}
                  placeholder="Sud"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Villes incluses</label>
                <input
                  type="text"
                  required
                  value={zoneCities}
                  onChange={(e) => setZoneCities(e.target.value)}
                  placeholder="Kribi, Ebolowa, Sangmélima"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Frais (FCFA) *</label>
                  <input
                    type="number"
                    required
                    value={zoneFee}
                    onChange={(e) => setZoneFee(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Délai estimé</label>
                  <input
                    type="text"
                    required
                    value={zoneHours}
                    onChange={(e) => setZoneHours(e.target.value)}
                    placeholder="24h"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setZoneModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700"
                >
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* COMPANY MODAL */}
      {companyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-sm text-slate-900">Ajouter une Agence de Transport</h3>
              <button onClick={() => setCompanyModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateCompany} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nom de l'agence *</label>
                <input
                  type="text"
                  required
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  placeholder="Ex: Danay Express"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Téléphone guichet</label>
                <input
                  type="text"
                  value={compPhone}
                  onChange={(e) => setCompPhone(e.target.value)}
                  placeholder="+237 6..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Contact / Responsable</label>
                <input
                  type="text"
                  value={compContact}
                  onChange={(e) => setCompContact(e.target.value)}
                  placeholder="Guichet Messagerie Olembe"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Adresse à Yaoundé</label>
                <input
                  type="text"
                  value={compAddress}
                  onChange={(e) => setCompAddress(e.target.value)}
                  placeholder="Gare Voyageur, Mvan, Olembe..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>
              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setCompanyModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
