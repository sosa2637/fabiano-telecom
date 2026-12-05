"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Trash2,
  ArrowRight,
  ShoppingBag,
  MessageCircle,
  Tag,
  CheckCircle,
  AlertCircle,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatFCFA } from "@/lib/whatsapp";
import { SITE_INFO } from "@/lib/constants";

export default function CartPage() {
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    appliedPromo,
    applyPromo,
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;

    setPromoLoading(true);
    setPromoError("");
    setPromoSuccess("");

    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput.trim(), subtotal }),
      });
      const data = await res.json();

      if (!res.ok || !data.valid) {
        setPromoError(data.error || "Code promo invalide.");
      } else {
        applyPromo({
          code: data.promo.code,
          discountType: data.promo.discountType,
          discountValue: data.promo.discountValue,
          amount: data.promo.discountAmount,
        });
        setPromoSuccess(`Code ${data.promo.code} appliqué avec succès !`);
        setPromoInput("");
      }
    } catch (err) {
      setPromoError("Erreur lors de la validation du code promo.");
    } finally {
      setPromoLoading(false);
    }
  };

  const discountAmount = appliedPromo ? appliedPromo.amount : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  // WhatsApp formatted cart message
  const createCartWhatsAppUrl = () => {
    const lines = [
      "Bonjour Fabiano Telecom,",
      "",
      "Je souhaite commander les articles suivants de mon panier :",
      ...items.map(
        (i) =>
          `- *${i.name}* (x${i.quantity}) à ${formatFCFA(
            (i.promoPrice || i.price) * i.quantity
          )}`
      ),
      "",
      `💰 *Total articles :* ${formatFCFA(subtotal)}`,
      appliedPromo
        ? `🏷️ *Code promo appliqué :* ${appliedPromo.code} (-${formatFCFA(
            discountAmount
          )})`
        : null,
      appliedPromo ? `💵 *Total final :* ${formatFCFA(finalTotal)}` : null,
      "",
      "Merci de me confirmer la disponibilité pour un retrait à Avenue Kennedy ou une livraison.",
    ].filter(Boolean);

    return `https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5">
        <div className="h-20 w-20 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-inner">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Votre Panier est Actuellement Vide
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          Découvrez notre sélection de smartphones garantis et accessoires certifiés disponibles à la boutique Avenue Kennedy à Yaoundé.
        </p>
        <div className="pt-2">
          <Link
            href="/catalogue"
            className="inline-flex items-center space-x-2 rounded-xl bg-blue-600 text-white px-6 py-3.5 text-xs sm:text-sm font-bold shadow-lg hover:bg-blue-700 transition"
          >
            <span>Explorer le catalogue produits</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Mon Panier d'Achat
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Vérifiez vos articles avant de passer la commande ou de finaliser directement sur WhatsApp.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200/80 divide-y divide-slate-100">
            {items.map((item) => {
              const unitPrice =
                item.promoPrice && item.promoPrice > 0 ? item.promoPrice : item.price;
              const lineTotal = unitPrice * item.quantity;

              return (
                <div
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  {/* Image & Details */}
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="h-20 w-20 rounded-2xl bg-slate-50 overflow-hidden flex-shrink-0 border border-slate-100 p-1">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="space-y-1">
                      {item.brandName && (
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
                          {item.brandName}
                        </span>
                      )}
                      <h3 className="text-sm font-bold text-slate-900 hover:text-blue-600 transition">
                        <Link href={`/produit/${item.slug}`}>{item.name}</Link>
                      </h3>
                      {(item.storage || item.color) && (
                        <p className="text-[11px] text-slate-500">
                          {item.storage ? `${item.storage} ` : ""}
                          {item.color ? `• ${item.color}` : ""}
                        </p>
                      )}
                      <p className="text-xs font-semibold text-slate-800">
                        {formatFCFA(unitPrice)}
                      </p>
                    </div>
                  </div>

                  {/* Quantity & Delete */}
                  <div className="flex items-center justify-between sm:justify-end space-x-6 w-full sm:w-auto">
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 rounded-l-xl font-bold"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-xs font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2.5 py-1 text-slate-600 hover:bg-slate-200 rounded-r-xl font-bold"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">
                        {formatFCFA(lineTotal)}
                      </p>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 transition"
                      title="Supprimer du panier"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between items-center text-xs">
            <Link
              href="/catalogue"
              className="text-blue-600 font-bold hover:underline"
            >
              ← Continuer mes achats
            </Link>
            <button
              onClick={clearCart}
              className="text-rose-600 hover:underline font-semibold"
            >
              Vider le panier
            </button>
          </div>
        </div>

        {/* Right: Order Summary Box */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-5">
            <h2 className="text-base font-black text-slate-900 pb-3 border-b border-slate-100">
              Récapitulatif de la commande
            </h2>

            {/* Promo Code Form */}
            <div>
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Code promo (ex: FABIANO10)"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs uppercase font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  disabled={promoLoading}
                  className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition disabled:opacity-50"
                >
                  {promoLoading ? "..." : "Appliquer"}
                </button>
              </form>

              {promoSuccess && (
                <p className="mt-2 text-[11px] font-semibold text-emerald-600 flex items-center space-x-1">
                  <CheckCircle className="h-3.5 w-3.5" />
                  <span>{promoSuccess}</span>
                </p>
              )}
              {promoError && (
                <p className="mt-2 text-[11px] font-semibold text-rose-600 flex items-center space-x-1">
                  <AlertCircle className="h-3.5 w-3.5" />
                  <span>{promoError}</span>
                </p>
              )}
            </div>

            {/* Amounts */}
            <div className="space-y-2.5 text-xs text-slate-600 border-t border-slate-100 pt-4">
              <div className="flex justify-between">
                <span>Sous-total articles</span>
                <span className="font-bold text-slate-900">{formatFCFA(subtotal)}</span>
              </div>

              {appliedPromo && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Remise ({appliedPromo.code})</span>
                  <span>-{formatFCFA(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Frais de livraison</span>
                <span className="text-slate-500 italic">
                  Calculés à l'étape suivante
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3 flex justify-between text-sm sm:text-base font-black text-slate-900">
                <span>Total estimé</span>
                <span className="text-blue-600">{formatFCFA(finalTotal)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <Link
                href="/commander"
                className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/30 transition"
              >
                <span>Passer la commande</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href={createCartWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#128C7E] text-white text-xs font-bold flex items-center justify-center space-x-2 shadow transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Commander ce panier sur WhatsApp</span>
              </a>
            </div>

            {/* Reassurance */}
            <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                <span>Paiement sécurisé MTN MoMo, Orange Money ou à la livraison</span>
              </div>
              <div className="flex items-center space-x-2">
                <Truck className="h-4 w-4 text-blue-600 flex-shrink-0" />
                <span>Retrait Avenue Kennedy gratuit ou expédition sous 24h</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
