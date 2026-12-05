import { SITE_INFO } from "./constants";

export interface WhatsAppProductMessageParams {
  productName: string;
  model?: string | null;
  color?: string | null;
  storage?: string | null;
  price: number;
  promoPrice?: number | null;
  quantity?: number;
  customerName?: string;
  city?: string;
  district?: string;
  paymentMethod?: string;
}

export function formatFCFA(amount: number): string {
  return new Intl.NumberFormat("fr-FR").format(Math.round(amount)) + " FCFA";
}

export function createProductWhatsAppUrl(params: WhatsAppProductMessageParams): string {
  const currentPrice = params.promoPrice && params.promoPrice > 0 ? params.promoPrice : params.price;
  const qty = params.quantity || 1;
  const total = currentPrice * qty;

  const lines = [
    "Bonjour Fabiano Telecom,",
    "",
    "Je souhaite commander le produit suivant :",
    `📱 *Produit :* ${params.productName}`,
    params.model ? `🔧 *Modèle :* ${params.model}` : null,
    params.color ? `🎨 *Couleur :* ${params.color}` : null,
    params.storage ? `💾 *Capacité :* ${params.storage}` : null,
    `🔢 *Quantité :* ${qty}`,
    `💰 *Prix unitaire :* ${formatFCFA(currentPrice)}`,
    qty > 1 ? `💵 *Total estimé :* ${formatFCFA(total)}` : null,
    "",
    params.customerName ? `👤 *Nom :* ${params.customerName}` : null,
    params.city ? `📍 *Ville :* ${params.city}` : null,
    params.district ? `🏡 *Quartier :* ${params.district}` : null,
    params.paymentMethod ? `💳 *Mode de paiement souhaité :* ${params.paymentMethod}` : null,
    "",
    "Merci de me confirmer la disponibilité et les modalités de livraison / retrait.",
  ].filter(Boolean);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${SITE_INFO.whatsappNumber}?text=${text}`;
}

export function createOrderConfirmationWhatsAppUrl(order: {
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  city: string;
  paymentMethod: string;
  items: Array<{ productName: string; quantity: number; variantName?: string | null }>;
}): string {
  const itemsText = order.items
    .map((item) => `- ${item.productName}${item.variantName ? ` (${item.variantName})` : ""} x${item.quantity}`)
    .join("\n");

  const lines = [
    "Bonjour Fabiano Telecom,",
    "",
    `Je viens de passer la commande *#${order.orderNumber}* sur votre site internet :`,
    `👤 *Client :* ${order.customerName}`,
    `📍 *Ville :* ${order.city}`,
    `💳 *Paiement choisi :* ${order.paymentMethod}`,
    `💰 *Montant total :* ${formatFCFA(order.totalAmount)}`,
    "",
    "📦 *Articles commandés :*",
    itemsText,
    "",
    "Je souhaite valider ma commande avec votre équipe commerciale. Merci !",
  ];

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${SITE_INFO.whatsappNumber}?text=${text}`;
}

export function createAdminCustomerWhatsAppUrl(phone: string, orderNumber: string, statusText: string, trackingNumber?: string | null, carrierName?: string | null): string {
  // Clean phone number (remove spaces, leading +)
  let cleanPhone = phone.replace(/[^0-9]/g, "");
  if (!cleanPhone.startsWith("237") && cleanPhone.length === 9) {
    cleanPhone = "237" + cleanPhone;
  }

  const lines = [
    "Bonjour cher(e) client(e),",
    "",
    `Ici l'équipe *Fabiano Telecom* (Avenue Kennedy, Yaoundé).`,
    `Concernant votre commande *#${orderNumber}* :`,
    `📢 *Statut actuel :* ${statusText}`,
    carrierName ? `🚚 *Transporteur / Agence :* ${carrierName}` : null,
    trackingNumber ? `🔖 *Numéro de bordereau / suivi :* ${trackingNumber}` : null,
    "",
    "Nous restons à votre entière disposition au 695 35 66 40.",
    "Merci de votre confiance !",
  ].filter(Boolean);

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${cleanPhone}?text=${text}`;
}
