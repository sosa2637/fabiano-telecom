"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Truck,
  CheckCircle2,
  Clock,
  Package,
  MapPin,
  Calendar,
  AlertCircle,
  MessageCircle,
  PhoneCall,
  ChevronRight,
} from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";
import { ORDER_STATUSES, SITE_INFO } from "@/lib/constants";

function OrderTrackingContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("order") || "");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState("");

  const fetchOrder = async (orderRef: string) => {
    if (!orderRef.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);

    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderRef.trim())}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error || "Aucune commande trouvée avec ce numéro.");
      } else {
        setOrder(data);
      }
    } catch (err) {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialOrder = searchParams.get("order");
    if (initialOrder) {
      setQuery(initialOrder);
      fetchOrder(initialOrder);
    }
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(query);
  };

  const currentStep = order ? ORDER_STATUSES[order.status]?.step || 1 : 1;

  const steps = [
    { step: 1, title: "Commande Reçue", desc: "En attente de validation" },
    { step: 2, title: "Confirmée", desc: "Commande acceptée" },
    { step: 3, title: "En Préparation", desc: "Emballage & vérification" },
    { step: 4, title: "Expédiée / En route", desc: "Transmise au transporteur" },
    { step: 5, title: "Livrée", desc: "Remise au destinataire" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex h-12 w-12 rounded-2xl bg-blue-100 text-blue-600 items-center justify-center mx-auto">
          <Truck className="h-6 w-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Suivi de Commande & Colis
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
          Saisissez votre numéro de commande (ex : <strong>FAB-241115-1001</strong>) pour suivre son acheminement en temps réel.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl shadow-sm border border-slate-200/80 max-w-2xl mx-auto">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Numéro de commande (ex: FAB-241115-1001)..."
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-4 pr-10 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <Search className="absolute right-3.5 top-3.5 h-4 w-4 text-slate-400" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-blue-600 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Recherche..." : "Suivre"}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Search Result */}
      {order && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-8">
          {/* Order Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Commande :</span>
                <span className="font-mono text-base font-black text-slate-900">
                  #{order.orderNumber}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Destinataire : <strong className="text-slate-800">{order.customer?.fullName}</strong> ({order.delivery?.city || order.customer?.city})
              </p>
            </div>

            <div>
              <span
                className={`px-3.5 py-1.5 rounded-full text-xs font-black border ${
                  ORDER_STATUSES[order.status]?.color || "bg-slate-100 text-slate-800"
                }`}
              >
                {ORDER_STATUSES[order.status]?.label || order.status}
              </span>
            </div>
          </div>

          {/* Progress Timeline */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
              Progression de la livraison
            </h2>

            <div className="relative">
              <div className="hidden sm:block absolute top-1/2 left-0 right-0 h-1 bg-slate-100 -translate-y-1/2 z-0"></div>
              <div
                className="hidden sm:block absolute top-1/2 left-0 h-1 bg-blue-600 -translate-y-1/2 z-0 transition-all duration-500"
                style={{
                  width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
                }}
              ></div>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
                {steps.map((s) => {
                  const isDone = currentStep >= s.step;
                  const isCurrent = currentStep === s.step;

                  return (
                    <div
                      key={s.step}
                      className="flex sm:flex-col items-center sm:text-center space-x-3 sm:space-x-0"
                    >
                      <div
                        className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-sm ${
                          isDone
                            ? "bg-blue-600 text-white ring-4 ring-blue-100"
                            : "bg-slate-100 text-slate-400 border border-slate-200"
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="h-5 w-5" /> : s.step}
                      </div>

                      <div className="sm:mt-2.5">
                        <p
                          className={`text-xs font-bold ${
                            isCurrent
                              ? "text-blue-600"
                              : isDone
                              ? "text-slate-900"
                              : "text-slate-400"
                          }`}
                        >
                          {s.title}
                        </p>
                        <p className="text-[10px] text-slate-400 leading-tight">
                          {s.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Shipping Carrier Info (if available) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-100 text-xs">
            <div className="space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold block">
                Transporteur / Agence d'expédition
              </span>
              <p className="font-bold text-slate-900 text-sm">
                {order.delivery?.shippingCompany?.name ||
                  (order.deliveryType === "STORE_PICKUP"
                    ? "Retrait en boutique (Avenue Kennedy)"
                    : "Coursier Fabiano Express (Yaoundé)")}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold block">
                Numéro de bordereau / Suivi colis
              </span>
              <p className="font-mono font-black text-slate-900 text-sm">
                {order.delivery?.trackingNumber ? (
                  <span className="bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    {order.delivery.trackingNumber}
                  </span>
                ) : (
                  <span className="text-slate-500 italic font-sans font-normal">
                    En cours d'attribution par la boutique
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Items Summary */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Contenu du colis ({order.items?.length || 0})
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {order.items?.map((item: any) => (
                <div key={item.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <span className="font-bold text-slate-900">{item.productName}</span>
                    {item.variantName && (
                      <span className="text-slate-500 ml-1.5">({item.variantName})</span>
                    )}
                    <span className="text-slate-400 ml-2">x{item.quantity}</span>
                  </div>
                  <span className="font-bold text-slate-900">{formatFCFA(item.total)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between text-xs font-bold text-slate-800">
              <span>Montant Total</span>
              <span className="text-blue-600 text-sm">{formatFCFA(order.totalAmount)}</span>
            </div>
          </div>

          {/* Direct Support Button */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
            <a
              href={`https://wa.me/${SITE_INFO.whatsappNumber}?text=Bonjour%20Fabiano%20Telecom%2C%20je%20souhaite%20des%20informations%20sur%20ma%20commande%20%23${order.orderNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white text-xs font-bold flex items-center justify-center space-x-2 transition"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Assistance sur WhatsApp pour ce colis</span>
            </a>

            <a
              href="tel:+237695356640"
              className="py-3 px-4 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold flex items-center justify-center space-x-2 hover:bg-slate-50 transition"
            >
              <PhoneCall className="h-4 w-4 text-blue-600" />
              <span>Appeler le magasin</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-3 text-xs text-slate-500 font-medium">Chargement du suivi de commande...</p>
        </div>
      }
    >
      <OrderTrackingContent />
    </Suspense>
  );
}
