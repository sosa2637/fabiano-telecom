"use client";

import React, { useEffect, useState } from "react";
import {
  Layers,
  Search,
  Plus,
  Minus,
  AlertTriangle,
  RefreshCw,
  History,
  X,
  CheckCircle,
} from "lucide-react";

export default function AdminStockPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [movements, setMovements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [type, setType] = useState("IN"); // IN, OUT, ADJUSTMENT
  const [quantity, setQuantity] = useState("1");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadStock() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/stocks");
      const data = await res.json();
      setProducts(data.products || []);
      setMovements(data.recentMovements || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStock();
  }, []);

  const openAdjustModal = (product: any, defaultType = "IN") => {
    setSelectedProduct(product);
    setType(defaultType);
    setQuantity("1");
    setReason(defaultType === "IN" ? "Arrivage nouveau stock boutique" : "Ajustement inventaire physique");
    setModalOpen(true);
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSaving(true);

    try {
      const res = await fetch("/api/admin/stocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          type,
          quantity: parseInt(quantity, 10),
          reason,
        }),
      });

      if (!res.ok) throw new Error("Erreur");

      setModalOpen(false);
      loadStock();
    } catch (err) {
      alert("Erreur lors de l'ajustement du stock.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter((p) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand?.name?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Gestion des Stocks & Mouvements
          </h1>
          <p className="text-xs text-slate-500">
            Inventaire en temps réel à la boutique Avenue Kennedy et journal d'audit
          </p>
        </div>

        <button
          onClick={loadStock}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Actualiser</span>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80">
        <div className="relative max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un modèle pour ajuster le stock..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-3.5 pr-8 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-slate-400" />
        </div>
      </div>

      {/* Stock Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Produit</th>
                <th className="py-3 px-4">Catégorie</th>
                <th className="py-3 px-4">Marque</th>
                <th className="py-3 px-4">Stock Actuel</th>
                <th className="py-3 px-4">État Stock</th>
                <th className="py-3 px-4 text-right">Ajustement Rapide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const isLow = p.stock <= 3;
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{p.sku}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{p.category?.name}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">{p.brand?.name}</td>
                    <td className="py-3 px-4 font-black text-slate-900 text-sm">
                      {p.stock}
                    </td>
                    <td className="py-3 px-4">
                      {isLow ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                          <AlertTriangle className="h-3 w-3" />
                          <span>Faible ({p.stock})</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          Confortable
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openAdjustModal(p, "IN")}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100 transition inline-flex items-center space-x-1"
                        title="Ajouter du stock"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Entrée</span>
                      </button>
                      <button
                        onClick={() => openAdjustModal(p, "OUT")}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold hover:bg-rose-100 transition inline-flex items-center space-x-1"
                        title="Sortie de stock"
                      >
                        <Minus className="h-3 w-3" />
                        <span>Sortie</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Movements Audit Trail */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
          <History className="h-4 w-4 text-blue-600" />
          <span>Historique des Mouvements de Stock (Journal d'audit)</span>
        </h2>

        <div className="divide-y divide-slate-100 text-xs">
          {movements.map((m) => (
            <div key={m.id} className="py-2.5 flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="font-bold text-slate-800">{m.product?.name}</p>
                <p className="text-[10px] text-slate-400">
                  {new Date(m.createdAt).toLocaleString("fr-FR")} • Motif: {m.reason}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`px-2 py-0.5 rounded font-black text-[10px] ${
                    m.type === "IN"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {m.type === "IN" ? `+${m.quantity}` : `-${m.quantity}`}
                </span>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Nouveau stock: {m.newStock}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ADJUST MODAL */}
      {modalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-sm text-slate-900">
                  Ajuster le stock
                </h3>
                <p className="text-xs text-slate-500">{selectedProduct.name}</p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAdjustStock} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Type d'opération
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                >
                  <option value="IN">Entrée de stock (+)</option>
                  <option value="OUT">Sortie de stock (-)</option>
                  <option value="ADJUSTMENT">Définir le stock exact (=)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Quantité
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-black text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Motif de l'opération
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ex: Arrivage cargaison, vente physique comptoir, casse..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Enregistrement..." : "Confirmer l'ajustement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
