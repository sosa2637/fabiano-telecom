"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  MapPin,
  CreditCard,
  Phone,
  MessageCircle,
  Building,
  CheckCircle,
  AlertCircle,
  Store,
  Banknote,
  Building2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatFCFA } from "@/lib/whatsapp";
import {
  CAMEROON_CITIES,
  DELIVERY_TYPES,
  PAYMENT_METHODS,
  SITE_INFO,
} from "@/lib/constants";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, appliedPromo, clearCart } = useCart();

  // Form State
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Yaoundé");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState("YAOUNDE_DELIVERY");
  const [paymentMethod, setPaymentMethod] = useState("PAYMENT_ON_CONFIRMATION");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-adjust delivery type if city is not Yaoundé
  useEffect(() => {
    if (city !== "Yaoundé" && deliveryType === "YAOUNDE_DELIVERY") {
      setDeliveryType("REGIONAL_SHIPPING");
    }
  }, [city, deliveryType]);

  // If phone changes and whatsapp is empty, copy phone to whatsapp
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPhone(val);
    if (!whatsapp) {
      setWhatsapp(val);
    }
  };

  // Calculate delivery fee
  const currentCityObj = CAMEROON_CITIES.find(
    (c) => c.name.toLowerCase() === city.toLowerCase()
  );

  let deliveryFee = 0;
  if (deliveryType === "STORE_PICKUP") {
    deliveryFee = 0;
  } else if (deliveryType === "YAOUNDE_DELIVERY") {
    deliveryFee = 1500;
  } else if (deliveryType === "REGIONAL_SHIPPING") {
    deliveryFee = currentCityObj?.deliveryFee || 3000;
  }

  const discountAmount = appliedPromo ? appliedPromo.amount : 0;
  const totalAmount = Math.max(0, subtotal + deliveryFee - discountAmount);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !phone.trim() || !city) {
      setError("Veuillez renseigner votre nom complet, votre téléphone et la ville.");
      return;
    }

    if (items.length === 0) {
      setError("Votre panier est vide.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        customer: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          whatsapp: whatsapp.trim() || phone.trim(),
          email: email.trim() || null,
          city: city.trim(),
          district: district.trim() || null,
          address: address.trim() || null,
        },
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          quantity: i.quantity,
          variantName: [i.storage, i.color].filter(Boolean).join(" - ") || null,
        })),
        deliveryType,
        paymentMethod,
        promoCode: appliedPromo?.code || null,
        notes: notes.trim() || null,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Une erreur est survenue.");
      }

      // Clear cart
      clearCart();

      // Redirect to confirmation page
      router.push(`/confirmation/${data.order.orderNumber}`);
    } catch (err: any) {
      setError(err.message || "Impossible d'enregistrer votre commande.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Votre panier est vide</h1>
        <p className="text-xs text-slate-500">Ajoutez des articles avant de finaliser votre commande.</p>
        <Link
          href="/catalogue"
          className="inline-flex rounded-xl bg-blue-600 text-white px-5 py-2.5 text-xs font-bold"
        >
          Retour au catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Finaliser ma Commande
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Renseignez vos coordonnées de livraison. Vous recevrez une confirmation immédiate et pourrez valider sur WhatsApp.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Customer & Delivery & Payment Forms */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Client Information */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                1
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Informations Personnelles
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nom et Prénom *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Jean-Pierre Manga"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Numéro de téléphone d'appel *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={handlePhoneChange}
                  placeholder="Ex: 695 35 66 40 ou 677 ..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Numéro WhatsApp (pour le suivi et photos du colis) *
                </label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Ex: 695 35 66 40"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Adresse e-mail (Optionnel)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="votre.email@exemple.cm"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          {/* 2. Delivery Destination */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                2
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Mode & Adresse de Livraison
              </h2>
            </div>

            {/* City & District */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Ville de destination *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {CAMEROON_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.region})
                    </option>
                  ))}
                  <option value="Autre ville">Autre ville du Cameroun</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Quartier / Repère
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Ex: Bastos, Bonapriso, Total Djeleng..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Adresse complète ou indications pour le livreur / agence
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: En face de l'ambassade, agence Buca Voyages Akwa, ou domicile porte bleue"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Delivery Methods Selector */}
            <div className="space-y-3 pt-3">
              <label className="text-xs font-bold text-slate-700 block">
                Choisissez le mode d'acheminement :
              </label>

              {/* Option 1: Boutique Pickup */}
              <label
                className={`flex items-start justify-between p-3.5 rounded-2xl border cursor-pointer transition ${
                  deliveryType === "STORE_PICKUP"
                    ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start space-x-3">
                  <input
                    type="radio"
                    name="deliveryType"
                    checked={deliveryType === "STORE_PICKUP"}
                    onChange={() => setDeliveryType("STORE_PICKUP")}
                    className="mt-1 text-blue-600"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                      <Store className="h-3.5 w-3.5 text-blue-600" />
                      <span>Retrait en Boutique Avenue Kennedy (Yaoundé)</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Gratuit. Venez retirer votre colis au comptoir après validation.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black text-emerald-600">Gratuit</span>
              </label>

              {/* Option 2: Yaounde Delivery */}
              {city === "Yaoundé" && (
                <label
                  className={`flex items-start justify-between p-3.5 rounded-2xl border cursor-pointer transition ${
                    deliveryType === "YAOUNDE_DELIVERY"
                      ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <input
                      type="radio"
                      name="deliveryType"
                      checked={deliveryType === "YAOUNDE_DELIVERY"}
                      onChange={() => setDeliveryType("YAOUNDE_DELIVERY")}
                      className="mt-1 text-blue-600"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                        <Truck className="h-3.5 w-3.5 text-orange-600" />
                        <span>Livraison Express Yaoundé par Coursier Moto</span>
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Directement à domicile ou bureau en 1h à 4h.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-slate-900">1 500 FCFA</span>
                </label>
              )}

              {/* Option 3: Regional Shipping */}
              <label
                className={`flex items-start justify-between p-3.5 rounded-2xl border cursor-pointer transition ${
                  deliveryType === "REGIONAL_SHIPPING"
                    ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start space-x-3">
                  <input
                    type="radio"
                    name="deliveryType"
                    checked={deliveryType === "REGIONAL_SHIPPING"}
                    onChange={() => setDeliveryType("REGIONAL_SHIPPING")}
                    className="mt-1 text-blue-600"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900 flex items-center space-x-1.5">
                      <Truck className="h-3.5 w-3.5 text-blue-600" />
                      <span>Expédition Sécurisée en Agence (10 Régions)</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Touristique Express, Buca, Finexs. Colis scellé avec bordereau.
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black text-slate-900">
                  {formatFCFA(currentCityObj?.deliveryFee || 3000)}
                </span>
              </label>
            </div>
          </div>

          {/* 3. Payment Methods */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                3
              </span>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Mode de Règlement
              </h2>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs leading-5 text-blue-900">
              Le paiement en ligne (MTN MoMo, Orange Money et virement) n'est pas encore activé.
              Envoyez votre commande sans effectuer de transfert : l'équipe Fabiano vous contactera
              pour confirmer le règlement avant toute préparation.
            </div>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((pm) => {
                // Cash on delivery only available for Yaoundé
                if (pm.id === "CASH_ON_DELIVERY" && city !== "Yaoundé") {
                  return null;
                }

                return (
                  <label
                    key={pm.id}
                    className={`block p-3.5 rounded-2xl border cursor-pointer transition ${
                      paymentMethod === pm.id
                        ? "border-blue-600 bg-blue-50/40 ring-1 ring-blue-600"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === pm.id}
                          onChange={() => setPaymentMethod(pm.id)}
                          className="text-blue-600"
                        />
                        <span className="text-xs font-bold text-slate-900">
                          {pm.name}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${pm.badgeColor}`}>
                        {pm.shortName}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 pl-6">
                      {pm.description}
                    </p>
                  </label>
                );
              })}
            </div>

            {/* Client Notes */}
            <div className="pt-3 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Instructions particulières ou notes sur la commande
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Livrer de préférence après 15h, ou me joindre sur mon deuxième numéro..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              ></textarea>
            </div>
          </div>
        </div>

        {/* Right: Order Summary Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 space-y-5 sticky top-24">
            <h2 className="text-base font-black text-slate-900 pb-3 border-b border-slate-100">
              Votre Commande ({items.length} article{items.length > 1 ? "s" : ""})
            </h2>

            {/* Items mini list */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2.5 truncate">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-10 w-10 rounded-lg object-contain bg-slate-50 border p-0.5"
                    />
                    <div className="truncate">
                      <p className="font-bold text-slate-900 truncate">{item.name}</p>
                      <p className="text-[11px] text-slate-400">Qté: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900 flex-shrink-0">
                    {formatFCFA((item.promoPrice || item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-4">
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
                <span>Frais d'acheminement ({city})</span>
                <span className="font-bold text-slate-900">
                  {deliveryFee === 0 ? "Gratuit" : formatFCFA(deliveryFee)}
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-black text-slate-900">
                <span>Total à régler</span>
                <span className="text-blue-600 text-lg">
                  {formatFCFA(totalAmount)}
                </span>
              </div>
            </div>

            {/* Confirm Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-black flex items-center justify-center space-x-2 shadow-lg shadow-orange-600/30 transition disabled:opacity-50"
            >
              {loading ? (
                <span>Validation en cours...</span>
              ) : (
                <>
                  <span>Confirmer la commande</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              En confirmant, votre commande est enregistrée et notre équipe vous contacte immédiatement.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
