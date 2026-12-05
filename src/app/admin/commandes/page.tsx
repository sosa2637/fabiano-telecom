"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  CheckCircle,
  Truck,
  MessageCircle,
  Printer,
  X,
  CreditCard,
  MapPin,
  RefreshCw,
  Download,
} from "lucide-react";
import { formatFCFA, createAdminCustomerWhatsAppUrl } from "@/lib/whatsapp";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [updateStatus, setUpdateStatus] = useState("");
  const [updatePaymentStatus, setUpdatePaymentStatus] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shippingCompanyId, setShippingCompanyId] = useState("");
  const [shippingCompanies, setShippingCompanies] = useState<any[]>([]);
  const [updating, setUpdating] = useState(false);

  async function loadOrders() {
    setLoading(true);
    try {
      const [ordRes, delRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/deliveries"),
      ]);
      const o = await ordRes.json();
      const d = await delRes.json();
      setOrders(o || []);
      setShippingCompanies(d.shippingCompanies || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const openOrderModal = (ord: any) => {
    setSelectedOrder(ord);
    setUpdateStatus(ord.status);
    setUpdatePaymentStatus(ord.paymentStatus);
    setTrackingNumber(ord.delivery?.trackingNumber || "");
    setShippingCompanyId(ord.delivery?.shippingCompanyId || "");
    setModalOpen(true);
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          status: updateStatus,
          paymentStatus: updatePaymentStatus,
          trackingNumber: trackingNumber.trim() || null,
          shippingCompanyId: shippingCompanyId || null,
        }),
      });

      if (!res.ok) throw new Error("Erreur mise à jour");

      setModalOpen(false);
      loadOrders();
    } catch (err) {
      alert("Erreur lors de la mise à jour de la commande.");
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer?.fullName.toLowerCase().includes(q) ||
        o.customer?.phone.toLowerCase().includes(q) ||
        o.customer?.city.toLowerCase().includes(q)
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
            Gestion des Commandes
          </h1>
          <p className="text-xs text-slate-500">
            Suivi des ventes, expéditions et validations de paiement
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <a
            href="/api/admin/orders/export"
            download
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 shadow-sm transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Exporter en CSV</span>
          </a>

          <button
            onClick={loadOrders}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Actualiser</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par N° commande, client, ville..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-3.5 pr-8 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-slate-400" />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="">Tous les statuts</option>
            <option value="PENDING">En attente</option>
            <option value="CONFIRMED">Confirmée</option>
            <option value="PREPARING">En préparation</option>
            <option value="SHIPPED">Expédiée</option>
            <option value="DELIVERED">Livrée</option>
            <option value="CANCELLED">Annulée</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Commande</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Ville / Mode</th>
                <th className="py-3 px-4">Articles</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Paiement</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((ord) => {
                const statusObj = ORDER_STATUSES[ord.status] || {
                  label: ord.status,
                  color: "bg-slate-100 text-slate-800",
                };
                const payObj = PAYMENT_STATUSES[ord.paymentStatus] || {
                  label: ord.paymentStatus,
                  color: "bg-slate-100 text-slate-800",
                };

                return (
                  <tr key={ord.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {ord.orderNumber}
                      <span className="block text-[10px] text-slate-400 font-sans font-normal">
                        {new Date(ord.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{ord.customer?.fullName}</p>
                      <p className="text-[10px] text-slate-500">{ord.customer?.phone}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800">{ord.customer?.city}</p>
                      <p className="text-[10px] text-slate-400">{ord.deliveryType}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {ord.items?.length} article{ord.items?.length > 1 ? "s" : ""}
                    </td>
                    <td className="py-3 px-4 font-black text-slate-900">
                      {formatFCFA(ord.totalAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${payObj.color}`}>
                        {payObj.label}
                      </span>
                      <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                        {ord.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusObj.color}`}>
                        {statusObj.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <Link
                          href={`/admin/commandes/${ord.id}/facture`}
                          target="_blank"
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold transition flex items-center space-x-1"
                          title="Imprimer / Exporter Facture PDF"
                        >
                          <Printer className="h-3 w-3 text-slate-600" />
                          <span className="hidden sm:inline">Facture</span>
                        </Link>

                        <button
                          onClick={() => openOrderModal(ord)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-blue-600 text-white font-bold transition flex items-center space-x-1"
                        >
                          <Eye className="h-3 w-3" />
                          <span>Détails</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ORDER DETAILS & STATUS MODAL */}
      {modalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <span>Commande #{selectedOrder.orderNumber}</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Client : {selectedOrder.customer?.fullName} • {selectedOrder.customer?.phone}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Link
                  href={`/admin/commandes/${selectedOrder.id}/facture`}
                  target="_blank"
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100 transition"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Imprimer Facture</span>
                </Link>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Articles Table */}
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Articles
              </p>
              <div className="bg-slate-50 p-4 rounded-2xl divide-y divide-slate-200 text-xs">
                {selectedOrder.items?.map((item: any) => (
                  <div key={item.id} className="py-2 first:pt-0 last:pb-0 flex justify-between">
                    <div>
                      <p className="font-bold text-slate-900">{item.productName}</p>
                      {item.variantName && (
                        <p className="text-[11px] text-slate-500">{item.variantName}</p>
                      )}
                      <p className="text-[10px] text-slate-400">
                        {formatFCFA(item.productPrice)} x {item.quantity}
                      </p>
                    </div>
                    <span className="font-black text-slate-900">{formatFCFA(item.total)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs font-black px-2 pt-1 text-slate-900">
                <span>Total Commande :</span>
                <span className="text-blue-600">{formatFCFA(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            {/* Update Status Form */}
            <form onSubmit={handleUpdateOrder} className="space-y-4 pt-3 border-t border-slate-100 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Statut de la commande
                  </label>
                  <select
                    value={updateStatus}
                    onChange={(e) => setUpdateStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                  >
                    <option value="PENDING">En attente</option>
                    <option value="CONFIRMED">Confirmée</option>
                    <option value="PREPARING">En préparation</option>
                    <option value="SHIPPED">Expédiée (En agence/route)</option>
                    <option value="DELIVERED">Livrée avec succès</option>
                    <option value="CANCELLED">Annulée</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Statut du paiement
                  </label>
                  <select
                    value={updatePaymentStatus}
                    onChange={(e) => setUpdatePaymentStatus(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-bold"
                  >
                    <option value="PENDING">En attente de paiement</option>
                    <option value="PAID">Payé & Validé</option>
                    <option value="FAILED">Échoué</option>
                    <option value="REFUNDED">Remboursé</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Transporteur / Agence d'expédition
                  </label>
                  <select
                    value={shippingCompanyId}
                    onChange={(e) => setShippingCompanyId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
                  >
                    <option value="">Sélectionner une agence...</option>
                    {shippingCompanies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Numéro de bordereau / suivi
                  </label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="Ex: BUCA-DLA-8921"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              {/* WhatsApp direct notification to customer button */}
              <div className="pt-2">
                <a
                  href={createAdminCustomerWhatsAppUrl(
                    selectedOrder.customer?.whatsapp || selectedOrder.customer?.phone || "",
                    selectedOrder.orderNumber,
                    ORDER_STATUSES[updateStatus]?.label || updateStatus,
                    trackingNumber,
                    shippingCompanies.find((c) => c.id === shippingCompanyId)?.name
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#25D366] text-white hover:bg-[#128C7E] font-bold text-xs flex items-center justify-center space-x-2 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Envoyer mise à jour au client sur WhatsApp ({selectedOrder.customer?.phone})</span>
                </a>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {updating ? "Mise à jour..." : "Enregistrer les modifications"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
