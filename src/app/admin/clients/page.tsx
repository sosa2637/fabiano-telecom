"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  MessageCircle,
  Phone,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  async function loadCustomers() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/customers");
      const d = await res.json();
      setCustomers(d || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const toggleBlock = async (c: any) => {
    const nextState = !c.isBlocked;
    const msg = nextState
      ? `Bloquer le client ${c.fullName} pour commande frauduleuse ?`
      : `Débloquer le client ${c.fullName} ?`;
    if (!confirm(msg)) return;

    try {
      await fetch("/api/admin/customers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId: c.id, isBlocked: nextState }),
      });
      loadCustomers();
    } catch (e) {
      alert("Erreur");
    }
  };

  const filtered = customers.filter((c) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        c.fullName.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Répertoire Clients & Fidélité
          </h1>
          <p className="text-xs text-slate-500">
            Historique des commandes clients, numéros WhatsApp et blocage anti-fraude
          </p>
        </div>

        <button
          onClick={loadCustomers}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Actualiser</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80">
        <div className="relative max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, téléphone, ville..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-3.5 pr-8 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-slate-400" />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Téléphone / WhatsApp</th>
                <th className="py-3 px-4">Ville / Quartier</th>
                <th className="py-3 px-4">Commandes</th>
                <th className="py-3 px-4">Total Dépensé</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4">
                    <p className="font-bold text-slate-900">{c.fullName}</p>
                    <p className="text-[10px] text-slate-400">
                      Inscrit le {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                    </p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-mono text-slate-800 font-semibold">{c.phone}</p>
                    {c.whatsapp && (
                      <a
                        href={`https://wa.me/${c.whatsapp.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-emerald-600 hover:underline flex items-center space-x-1"
                      >
                        <MessageCircle className="h-3 w-3" />
                        <span>Ouvrir WhatsApp</span>
                      </a>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-slate-800">{c.city}</p>
                    <p className="text-[10px] text-slate-400">{c.district || "Centre"}</p>
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-800">
                    {c._count?.orders || c.totalOrders || 0}
                  </td>
                  <td className="py-3 px-4 font-black text-blue-600">
                    {formatFCFA(c.totalSpent)}
                  </td>
                  <td className="py-3 px-4">
                    {c.isBlocked ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">
                        Bloqué
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        Actif
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => toggleBlock(c)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                        c.isBlocked
                          ? "bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-700"
                          : "bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700"
                      }`}
                    >
                      {c.isBlocked ? "Débloquer" : "Bloquer"}
                    </button>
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
