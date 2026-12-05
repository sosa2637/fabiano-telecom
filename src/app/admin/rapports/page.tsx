"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Download, RefreshCw, CreditCard, MapPin, Layers, Award } from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";

export default function AdminReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadReports() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reports");
      const d = await res.json();
      setData(d);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const handleExportCSV = () => {
    if (!data) return;

    // Create CSV content
    const rows = [
      ["Catégorie / Ville / Méthode", "Nombre de Commandes / Quantité", "Chiffre d'Affaires (FCFA)"],
      ...data.byCity.map((c: any) => [`Ville: ${c.city}`, c.orders, c.total]),
      ...data.byPaymentMethod.map((p: any) => [`Paiement: ${p.method}`, p.orders, p.total]),
      ...data.byCategory.map((cat: any) => [`Catégorie: ${cat.category}`, cat.quantity, cat.total]),
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," +
      rows.map((e) => e.join(";")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `rapport_ventes_fabiano_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
        <p className="text-xs font-bold text-slate-500">Calcul des rapports statistiques...</p>
      </div>
    );
  }

  const summary = data?.summary || {};
  const byPayment = data?.byPaymentMethod || [];
  const byCity = data?.byCity || [];
  const byCat = data?.byCategory || [];
  const topCust = data?.topCustomers || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Rapports & Statistiques Financières
          </h1>
          <p className="text-xs text-slate-500">
            Performance des ventes, canaux de paiement et ventilation géographique
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadReports}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
            title="Actualiser"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold shadow-md transition"
          >
            <Download className="h-4 w-4" />
            <span>Exporter en CSV (Excel)</span>
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Chiffre d'Affaires Global
          </p>
          <p className="text-2xl sm:text-3xl font-black text-blue-600">
            {formatFCFA(summary.totalRevenue || 0)}
          </p>
          <p className="text-[11px] text-slate-500">Total des ventes enregistrées</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Volume de Commandes
          </p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">
            {summary.totalOrdersCount || 0}
          </p>
          <p className="text-[11px] text-slate-500">Commandes non annulées</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-1">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Panier Moyen
          </p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600">
            {formatFCFA(summary.avgBasket || 0)}
          </p>
          <p className="text-[11px] text-slate-500">Par commande validée</p>
        </div>
      </div>

      {/* Middle Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* By Payment Method */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
            <CreditCard className="h-4 w-4 text-orange-600" />
            <span>Ventes par Mode de Règlement</span>
          </h2>

          <div className="space-y-3">
            {byPayment.map((p: any) => (
              <div key={p.method} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">{p.method}</span>
                  <span className="font-bold text-slate-900">
                    {formatFCFA(p.total)}{" "}
                    <span className="text-slate-400 font-normal">({p.orders} cmde)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-orange-500 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (p.total / (summary.totalRevenue || 1)) * 100
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Category */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
            <Layers className="h-4 w-4 text-blue-600" />
            <span>Ventes par Catégorie de Produits</span>
          </h2>

          <div className="space-y-3">
            {byCat.map((cat: any) => (
              <div key={cat.category} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-800">{cat.category}</span>
                  <span className="font-bold text-slate-900">
                    {formatFCFA(cat.total)}{" "}
                    <span className="text-slate-400 font-normal">({cat.quantity} unités)</span>
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full"
                    style={{
                      width: `${Math.min(
                        100,
                        (cat.total / (summary.totalRevenue || 1)) * 100
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Customers Ranking */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2 pb-3 border-b border-slate-100">
          <Award className="h-4 w-4 text-amber-500" />
          <span>Meilleurs Clients (Par montant d'achat)</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Rang</th>
                <th className="py-2.5 px-3">Nom du Client</th>
                <th className="py-2.5 px-3">Téléphone</th>
                <th className="py-2.5 px-3">Ville</th>
                <th className="py-2.5 px-3">Total Commandes</th>
                <th className="py-2.5 px-3 text-right">Montant Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topCust.map((c: any, index: number) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-black text-slate-600">#{index + 1}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{c.fullName}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{c.phone}</td>
                  <td className="py-2.5 px-3 text-slate-700">{c.city}</td>
                  <td className="py-2.5 px-3 font-bold">{c.totalOrders}</td>
                  <td className="py-2.5 px-3 font-black text-blue-600 text-right">
                    {formatFCFA(c.totalSpent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
