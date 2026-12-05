"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Clock,
  Truck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  MapPin,
  Flame,
} from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";
import { ORDER_STATUSES } from "@/lib/constants";

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/dashboard");
      const d = await res.json();
      setData(d);
    } catch (e) {
      console.error("Dashboard fetch error", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
        <p className="text-xs font-bold text-slate-500">Chargement des indicateurs Fabiano Telecom...</p>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const recentOrders = data?.recentOrders || [];
  const lowStock = data?.lowStockProducts || [];
  const cityStats = data?.cityStats || [];
  const topProducts = data?.topProducts || [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Tableau de Bord Commercial
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Activité des ventes, commandes et livraisons • Fabiano Telecom (Avenue Kennedy, Yaoundé)
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Actualiser les chiffres</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CA Aujourd'hui */}
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Ventes du Jour</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 font-bold">
              Aujourd'hui
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {formatFCFA(kpis.revenueToday || 0)}
          </p>
          <p className="text-[11px] text-slate-400">
            {kpis.ordersTodayCount || 0} commande{kpis.ordersTodayCount > 1 ? "s" : ""} passée{kpis.ordersTodayCount > 1 ? "s" : ""}
          </p>
        </div>

        {/* CA Mois */}
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Chiffre d'Affaires Mois</span>
            <span className="p-1.5 rounded-lg bg-blue-50 text-blue-600 font-bold">
              Mois en cours
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-blue-600 tracking-tight">
            {formatFCFA(kpis.revenueMonth || 0)}
          </p>
          <p className="text-[11px] text-slate-400">Total cumulé ce mois</p>
        </div>

        {/* Commandes en attente */}
        <Link
          href="/admin/commandes?status=PENDING"
          className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-2 hover:border-amber-400 transition group block"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>En Attente de Validation</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-amber-600 tracking-tight">
            {kpis.pendingOrdersCount || 0}
          </p>
          <p className="text-[11px] text-slate-400 group-hover:text-blue-600 transition flex items-center space-x-1">
            <span>À traiter rapidement</span>
            <ChevronRight className="h-3 w-3" />
          </p>
        </Link>

        {/* Commandes à expédier */}
        <Link
          href="/admin/commandes?status=CONFIRMED"
          className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200/80 space-y-2 hover:border-blue-400 transition group block"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>À Expédier / Préparer</span>
            <Truck className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {kpis.toShipOrdersCount || 0}
          </p>
          <p className="text-[11px] text-slate-400 group-hover:text-blue-600 transition flex items-center space-x-1">
            <span>Colis à confier en agence</span>
            <ChevronRight className="h-3 w-3" />
          </p>
        </Link>
      </div>

      {/* Middle Grid: City Breakdown & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* City Stats */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <MapPin className="h-4 w-4 text-orange-600" />
              <span>Ventes par Ville / Région (Cameroun)</span>
            </h2>
            <span className="text-[11px] text-slate-400">Répartition géographique</span>
          </div>

          <div className="space-y-3">
            {cityStats.length > 0 ? (
              cityStats.map((c: any) => (
                <div key={c.city} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">{c.city}</span>
                    <span className="text-slate-500">
                      {c.orders} commande{c.orders > 1 ? "s" : ""} •{" "}
                      <strong className="text-slate-900">{formatFCFA(c.total)}</strong>
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          (c.total / (kpis.revenueMonth || 1)) * 100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                Aucune vente enregistrée pour le moment.
              </p>
            )}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <Flame className="h-4 w-4 text-rose-600" />
              <span>Produits les Plus Vendus</span>
            </h2>
            <Link
              href="/admin/produits"
              className="text-xs text-blue-600 font-bold hover:underline"
            >
              Catalogue →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {topProducts.length > 0 ? (
              topProducts.map((p: any, idx: number) => (
                <div key={p.name} className="py-2.5 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <span className="h-6 w-6 rounded-full bg-slate-100 font-black text-slate-600 flex items-center justify-center text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-800 line-clamp-1">{p.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-900">{formatFCFA(p.revenue)}</p>
                    <p className="text-[10px] text-slate-400">{p.quantity} unité{p.quantity > 1 ? "s" : ""}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic py-4 text-center">
                Aucun historique de vente.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Orders & Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <ShoppingBag className="h-4 w-4 text-blue-600" />
              <span>Dernières Commandes Clients</span>
            </h2>
            <Link
              href="/admin/commandes"
              className="text-xs text-blue-600 font-bold hover:underline"
            >
              Voir toutes les commandes →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                <tr>
                  <th className="py-2.5 px-3">Réf</th>
                  <th className="py-2.5 px-3">Client</th>
                  <th className="py-2.5 px-3">Ville</th>
                  <th className="py-2.5 px-3">Montant</th>
                  <th className="py-2.5 px-3">Statut</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((ord: any) => {
                  const statusObj = ORDER_STATUSES[ord.status] || {
                    label: ord.status,
                    color: "bg-slate-100 text-slate-800",
                  };
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">
                        {ord.orderNumber}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-800">{ord.customer?.fullName}</p>
                        <p className="text-[10px] text-slate-400">{ord.customer?.phone}</p>
                      </td>
                      <td className="py-3 px-3 text-slate-600 font-medium">
                        {ord.customer?.city}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {formatFCFA(ord.totalAmount)}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusObj.color}`}>
                          {statusObj.label}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link
                          href={`/admin/commandes`}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white font-bold transition"
                        >
                          Gérer
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <span>Alertes Stock Faible</span>
            </h2>
            <Link
              href="/admin/stocks"
              className="text-xs text-rose-600 font-bold hover:underline"
            >
              Gérer stock →
            </Link>
          </div>

          <div className="space-y-3">
            {lowStock.length > 0 ? (
              lowStock.map((item: any) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-rose-50/50 border border-rose-100 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900 line-clamp-1">{item.name}</p>
                    <p className="text-[10px] text-slate-400">Réf: {item.sku}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-black text-[10px]">
                      {item.stock} restant{item.stock > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-emerald-600 py-4 text-center font-semibold">
                Tous vos stocks sont confortables.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
