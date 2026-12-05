"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Printer, ArrowLeft, Smartphone, CheckCircle, Clock } from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";
import { SITE_INFO } from "@/lib/constants";

export default function OrderInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const res = await fetch(`/api/admin/orders/${params.id}`);
        const data = await res.json();
        if (!res.ok || data.error) {
          setError(data.error || "Commande introuvable");
        } else {
          setOrder(data);
        }
      } catch (e) {
        setError("Erreur de chargement de la facture.");
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      fetchOrder();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-3 text-xs text-slate-500 font-semibold">Génération de la facture...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 text-center max-w-md">
          <p className="text-red-600 font-bold mb-4">{error || "Facture introuvable"}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl"
          >
            Retourner aux commandes
          </button>
        </div>
      </div>
    );
  }

  const isPaid = order.paymentStatus === "PAID";

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6">
      {/* Top Action Bar (hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between print:hidden">
        <button
          onClick={() => router.push("/admin/commandes")}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour aux Commandes</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-xl shadow-md transition"
          >
            <Printer className="h-4 w-4" />
            <span>Imprimer / Exporter PDF</span>
          </button>
        </div>
      </div>

      {/* Invoice Document (A4 format) */}
      <div className="max-w-4xl mx-auto bg-white p-8 sm:p-12 rounded-3xl shadow-lg border border-slate-200/80 print:shadow-none print:border-none print:p-0 print:m-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start pb-8 border-b-2 border-slate-100 gap-6">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black">
                <Smartphone className="h-5 w-5" />
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">
                FABIANO<span className="text-orange-500 ml-1">TELECOM</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium italic">
              {SITE_INFO.tagline}
            </p>
            <div className="mt-3 text-xs text-slate-600 space-y-0.5">
              <p className="font-semibold">{SITE_INFO.address}</p>
              <p>Téléphone / WhatsApp : {SITE_INFO.phone}</p>
              <p>Email : {SITE_INFO.email}</p>
              <p className="text-[11px] text-slate-400">RC / NUI Yaoundé - République du Cameroun</p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-black bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider mb-2">
              Facture Officielle
            </span>
            <h2 className="text-xl font-black text-slate-900">
              N° {order.orderNumber}
            </h2>
            <div className="mt-2 text-xs text-slate-500 space-y-0.5">
              <p>
                Date d'émission :{" "}
                <span className="font-semibold text-slate-700">
                  {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </p>
              <p>
                Statut paiement :{" "}
                <span
                  className={`font-bold ${
                    isPaid ? "text-emerald-600" : "text-amber-600"
                  }`}
                >
                  {isPaid ? "PAYÉ (Acquitté)" : "EN ATTENTE DE RÈGLEMENT"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Client & Delivery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-8 border-b border-slate-100 text-xs">
          <div>
            <h3 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-2">
              Facturé à (Client)
            </h3>
            <p className="text-sm font-black text-slate-900">{order.customer.fullName}</p>
            <p className="text-slate-600 mt-1">Téléphone : {order.customer.phone}</p>
            {order.customer.whatsapp && (
              <p className="text-slate-600">WhatsApp : {order.customer.whatsapp}</p>
            )}
            <p className="text-slate-600 mt-1 font-semibold">
              Ville : {order.customer.city}
              {order.customer.district && `, Quartier ${order.customer.district}`}
            </p>
            {order.customer.address && (
              <p className="text-slate-500 text-[11px] mt-0.5">
                Adresse : {order.customer.address}
              </p>
            )}
          </div>

          <div>
            <h3 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-2">
              Modalités de Livraison & Paiement
            </h3>
            <p className="font-bold text-slate-800">
              Mode :{" "}
              {order.deliveryType === "STORE_PICKUP"
                ? "Retrait en boutique Avenue Kennedy"
                : order.deliveryType === "YAOUNDE_DELIVERY"
                ? "Livraison Express Moto Yaoundé"
                : "Expédition Régionale par Agence de Voyage"}
            </p>
            {order.delivery?.shippingCompany && (
              <p className="text-slate-600 mt-1">
                Transporteur : <strong>{order.delivery.shippingCompany.name}</strong>
              </p>
            )}
            {order.delivery?.trackingNumber && (
              <p className="text-slate-600 mt-0.5">
                N° de Suivi / Bordereau :{" "}
                <span className="font-mono font-bold text-blue-600">
                  {order.delivery.trackingNumber}
                </span>
              </p>
            )}
            <p className="text-slate-600 mt-2">
              Méthode de paiement : <strong>{order.paymentMethod}</strong>
            </p>
          </div>
        </div>

        {/* Items Table */}
        <div className="py-8">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-2">Désignation de l'article</th>
                <th className="py-3 px-2 text-center">Quantité</th>
                <th className="py-3 px-2 text-right">Prix Unitaire</th>
                <th className="py-3 px-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {order.items.map((it: any) => (
                <tr key={it.id}>
                  <td className="py-3 px-2">
                    <p className="font-bold text-slate-900">{it.productName}</p>
                    {it.variantName && (
                      <p className="text-[11px] text-slate-500">{it.variantName}</p>
                    )}
                  </td>
                  <td className="py-3 px-2 text-center font-semibold text-slate-700">
                    {it.quantity}
                  </td>
                  <td className="py-3 px-2 text-right font-medium text-slate-600">
                    {formatFCFA(it.productPrice)}
                  </td>
                  <td className="py-3 px-2 text-right font-bold text-slate-900">
                    {formatFCFA(it.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start pt-4 border-t-2 border-slate-200 gap-6">
          <div className="text-xs text-slate-500 space-y-1.5 max-w-sm">
            <p className="font-bold text-slate-700">Conditions de Vente & Garantie :</p>
            <p>
              - Tous nos smartphones sont certifiés d'origine et bénéficient d'une garantie constructeur ou magasin de 12 à 24 mois.
            </p>
            <p>
              - Retrait et assistance après-vente assurés à notre boutique : Avenue Kennedy, Yaoundé.
            </p>
          </div>

          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total articles :</span>
              <span className="font-semibold">{formatFCFA(order.subtotal)}</span>
            </div>

            <div className="flex justify-between text-slate-600">
              <span>Frais de livraison :</span>
              <span className="font-semibold">
                {order.shippingFee === 0 ? "Gratuit (Boutique)" : formatFCFA(order.shippingFee)}
              </span>
            </div>

            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Remise appliquée :</span>
                <span>-{formatFCFA(order.discount)}</span>
              </div>
            )}

            <div className="flex justify-between items-center pt-3 border-t-2 border-slate-900 text-sm font-black text-slate-900">
              <span>NET À PAYER :</span>
              <span className="text-base text-blue-600">{formatFCFA(order.totalAmount)}</span>
            </div>

            <div className="pt-2 text-right">
              {isPaid ? (
                <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
                  <CheckCircle className="h-4 w-4" />
                  <span>COMMANDE ENTIÈREMENT RÉGLÉE</span>
                </div>
              ) : (
                <div className="inline-flex items-center space-x-1.5 text-xs font-bold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
                  <Clock className="h-4 w-4" />
                  <span>RÈGLEMENT EN ATTENTE</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Signature Box */}
        <div className="mt-12 pt-6 border-t border-slate-100 flex justify-between items-end text-xs text-slate-400">
          <div>
            <p className="font-semibold text-slate-600">La Direction Commerciale</p>
            <p className="text-[11px] text-slate-400 mt-8">Cachet & Signature Fabiano Telecom</p>
          </div>

          <div className="text-right text-[11px] text-slate-400">
            <p>Document généré informatiquement le {new Date().toLocaleDateString("fr-FR")}.</p>
            <p>Fabiano Telecom — Avenue Kennedy, Yaoundé, Cameroun.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
