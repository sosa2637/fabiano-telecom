"use client";

import React, { useEffect, useState } from "react";
import {
  CreditCard,
  Search,
  CheckCircle,
  XCircle,
  RefreshCw,
  X,
  FileCheck,
} from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";
import { PAYMENT_STATUSES } from "@/lib/constants";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [status, setStatus] = useState("PAID");
  const [transactionRef, setTransactionRef] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadPayments() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments");
      const d = await res.json();
      setPayments(d || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  const openConfirmModal = (p: any) => {
    setSelectedPayment(p);
    setStatus("PAID");
    setTransactionRef(p.transactionRef || "");
    setModalOpen(true);
  };

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;
    setSaving(true);

    try {
      const res = await fetch("/api/admin/payments", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: selectedPayment.id,
          status,
          transactionRef: transactionRef.trim() || null,
        }),
      });

      if (!res.ok) throw new Error("Erreur");

      setModalOpen(false);
      loadPayments();
    } catch (err) {
      alert("Erreur lors de la mise à jour du paiement.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Gestion des Paiements MoMo & Orange Money
          </h1>
          <p className="text-xs text-slate-500">
            Vérification manuelle des transactions, références de reçu et remboursements
          </p>
        </div>

        <button
          onClick={loadPayments}
          className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Actualiser</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Commande</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Méthode</th>
                <th className="py-3 px-4">Montant</th>
                <th className="py-3 px-4">Réf Transaction</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => {
                const payObj = PAYMENT_STATUSES[p.status] || {
                  label: p.status,
                  color: "bg-slate-100 text-slate-800",
                };
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {p.order?.orderNumber}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{p.order?.customer?.fullName}</p>
                      <p className="text-[10px] text-slate-400">{p.payerPhone || p.order?.customer?.phone}</p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {p.method}
                    </td>
                    <td className="py-3 px-4 font-black text-slate-900">
                      {formatFCFA(p.amount)}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {p.transactionRef || (
                        <span className="text-slate-400 italic">Non renseignée</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${payObj.color}`}>
                        {payObj.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => openConfirmModal(p)}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-bold transition flex items-center space-x-1 ml-auto"
                      >
                        <FileCheck className="h-3.5 w-3.5" />
                        <span>Valider</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CONFIRM MODAL */}
      {modalOpen && selectedPayment && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Validation du Paiement</h3>
                <p className="text-xs text-slate-500">
                  Commande #{selectedPayment.order?.orderNumber} ({formatFCFA(selectedPayment.amount)})
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Statut du paiement
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                >
                  <option value="PAID">Payé & Vérifié</option>
                  <option value="PENDING">En attente</option>
                  <option value="FAILED">Échoué</option>
                  <option value="REFUNDED">Remboursé</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Référence de la transaction (SMS MTN MoMo ou Orange Money)
                </label>
                <input
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="Ex: MTN-TXN-1294827 ou OM-89472"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono"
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
                  {saving ? "Validation..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
