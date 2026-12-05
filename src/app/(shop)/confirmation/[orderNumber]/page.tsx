import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Printer,
  Truck,
  MessageCircle,
  PhoneCall,
  MapPin,
  CreditCard,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatFCFA, createOrderConfirmationWhatsAppUrl } from "@/lib/whatsapp";
import { ORDER_STATUSES, PAYMENT_STATUSES, SITE_INFO } from "@/lib/constants";

export default async function OrderConfirmationPage({
  params,
}: {
  params: { orderNumber: string };
}) {
  const order = await prisma.order.findUnique({
    where: { orderNumber: params.orderNumber },
    include: {
      customer: true,
      items: true,
      delivery: { include: { shippingCompany: true } },
      payments: true,
    },
  });

  if (!order) {
    notFound();
  }

  const statusInfo = ORDER_STATUSES[order.status] || {
    label: order.status,
    color: "bg-slate-100 text-slate-800",
  };
  const paymentInfo = PAYMENT_STATUSES[order.paymentStatus] || {
    label: order.paymentStatus,
    color: "bg-slate-100 text-slate-800",
  };

  const whatsappUrl = createOrderConfirmationWhatsAppUrl({
    orderNumber: order.orderNumber,
    customerName: order.customer.fullName,
    totalAmount: order.totalAmount,
    city: order.customer.city,
    paymentMethod: order.paymentMethod,
    items: order.items.map((i) => ({
      productName: i.productName,
      quantity: i.quantity,
      variantName: i.variantName,
    })),
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Success Card */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 sm:p-8 text-center space-y-3">
        <div className="h-16 w-16 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Félicitations, Commande Enregistrée !
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
          Merci <strong className="text-slate-900">{order.customer.fullName}</strong> pour votre confiance. Votre commande a été transmise à l'équipe commerciale de Fabiano Telecom Avenue Kennedy.
        </p>

        {/* Order Number Badge */}
        <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-xl border border-emerald-300 shadow-sm mt-2">
          <span className="text-xs text-slate-500 font-medium">Référence commande :</span>
          <span className="text-sm font-black text-slate-900 font-mono">
            {order.orderNumber}
          </span>
        </div>
      </div>

      {/* Main Order Details Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div>
            <p className="text-xs text-slate-400">Date de la commande</p>
            <p className="text-sm font-bold text-slate-800">
              {new Date(order.createdAt).toLocaleDateString("fr-FR", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.color}`}>
              {statusInfo.label}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${paymentInfo.color}`}>
              {paymentInfo.label}
            </span>
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Articles commandés
          </h2>
          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-slate-900">{item.productName}</p>
                  {item.variantName && (
                    <p className="text-[11px] text-slate-500">{item.variantName}</p>
                  )}
                  <p className="text-[11px] text-slate-400">
                    {formatFCFA(item.productPrice)} x {item.quantity}
                  </p>
                </div>
                <span className="font-black text-slate-900">
                  {formatFCFA(item.total)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Recap */}
        <div className="bg-slate-50 rounded-2xl p-4 space-y-2 text-xs border border-slate-100">
          <div className="flex justify-between text-slate-600">
            <span>Sous-total articles</span>
            <span>{formatFCFA(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Remise promotionnelle</span>
              <span>-{formatFCFA(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>Frais de livraison</span>
            <span>{order.shippingFee === 0 ? "Gratuit" : formatFCFA(order.shippingFee)}</span>
          </div>
          <div className="border-t border-slate-200 pt-2 flex justify-between text-sm sm:text-base font-black text-slate-900">
            <span>Montant Total</span>
            <span className="text-blue-600">{formatFCFA(order.totalAmount)}</span>
          </div>
        </div>

        {/* Delivery Destination */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
            <span className="font-bold text-slate-900 flex items-center space-x-1.5">
              <MapPin className="h-4 w-4 text-orange-600" />
              <span>Adresse de destination</span>
            </span>
            <p className="text-slate-600 font-medium">
              {order.customer.fullName} - {order.customer.phone}
            </p>
            <p className="text-slate-500">
              {order.delivery?.city} {order.delivery?.district ? `(${order.delivery.district})` : ""}
            </p>
            {order.delivery?.fullAddress && (
              <p className="text-[11px] text-slate-400">
                {order.delivery.fullAddress}
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 bg-white space-y-1">
            <span className="font-bold text-slate-900 flex items-center space-x-1.5">
              <CreditCard className="h-4 w-4 text-blue-600" />
              <span>Mode de règlement choisi</span>
            </span>
            <p className="text-slate-800 font-semibold">{order.paymentMethod}</p>
            <p className="text-[11px] text-slate-500">
              {order.paymentMethod === "MOMO" && "Effectuez votre transfert MTN MoMo au 695 35 66 40."}
              {order.paymentMethod === "ORANGE_MONEY" && "Effectuez votre transfert Orange Money au compte officiel."}
              {order.paymentMethod === "CASH_ON_DELIVERY" && "Règlement en espèces à l'arrivée du coursier."}
              {order.paymentMethod === "IN_STORE" && "Paiement en caisse lors du retrait Avenue Kennedy."}
            </p>
          </div>
        </div>

        {/* PAYMENT INSTRUCTIONS BOX */}
        {(order.paymentMethod === "MOMO" || order.paymentMethod === "ORANGE_MONEY") && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 space-y-2 text-xs">
            <p className="font-bold text-amber-900 flex items-center space-x-1.5">
              <span>💳 Instructions de Paiement Mobile Cameroun</span>
            </p>
            {order.paymentMethod === "MOMO" && (
              <p className="text-amber-800 leading-relaxed">
                Tapez <strong>*126#</strong> sur votre téléphone MTN, choisissez Transfert d'argent vers le numéro :{" "}
                <strong className="underline text-slate-950 font-mono text-sm">+237 6 95 35 66 40</strong>{" "}
                (Bénéficiaire : <em>Fabiano Telecom</em>). Mentionnez la référence <strong>{order.orderNumber}</strong> en motif.
              </p>
            )}
            {order.paymentMethod === "ORANGE_MONEY" && (
              <p className="text-amber-800 leading-relaxed">
                Tapez <strong>*150#</strong> sur votre téléphone Orange, puis effectuez le transfert vers notre compte marchand officiel. Transmettez la référence de confirmation par WhatsApp.
              </p>
            )}
          </div>
        )}

        {/* WhatsApp Notification CTA Button */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-4 px-6 rounded-2xl bg-[#25D366] hover:bg-[#128C7E] text-white text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 shadow-lg shadow-emerald-600/20 transition"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Valider ma commande avec Fabiano sur WhatsApp</span>
          </a>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href={`/suivi?order=${order.orderNumber}`}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-300 text-slate-800 text-xs font-semibold flex items-center justify-center space-x-2 hover:bg-slate-50 transition"
            >
              <Truck className="h-4 w-4 text-blue-600" />
              <span>Suivre l'acheminement de mon colis</span>
            </Link>

            <Link
              href="/catalogue"
              className="flex-1 py-3 px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center justify-center space-x-2 hover:bg-slate-800 transition"
            >
              <span>Continuer mes achats</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
