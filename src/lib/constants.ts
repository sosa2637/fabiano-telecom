export const SITE_INFO = {
  name: "Fabiano Telecom",
  tagline: "Votre technologie, notre priorité.",
  description: "Vente de smartphones neufs et reconditionnés garantis, accessoires certifiés et services mobiles. Retrait boutique Avenue Kennedy ou expédition sécurisée dans tout le Cameroun.",
  address: "Avenue Kennedy, Yaoundé, Cameroun",
  city: "Yaoundé",
  country: "Cameroun",
  phone: "+237 6 95 35 66 40",
  whatsapp: "+237 6 95 35 66 40",
  whatsappNumber: "237695356640",
  whatsappUrl: "https://wa.me/237695356640",
  facebookUrl: "https://www.facebook.com/share/1HLCqxSrw1/?mibextid=wwXIfr",
  email: "contact@fabianotelecom.cm",
  openingHours: "Lundi - Samedi : 08h00 - 19h30 | Dimanche : 11h00 - 17h00",
  currency: "FCFA",
  currencyCode: "XAF",
};

export const CAMEROON_REGIONS = [
  { id: "centre", name: "Centre", defaultCity: "Yaoundé" },
  { id: "littoral", name: "Littoral", defaultCity: "Douala" },
  { id: "ouest", name: "Ouest", defaultCity: "Bafoussam" },
  { id: "nord_ouest", name: "Nord-Ouest", defaultCity: "Bamenda" },
  { id: "sud_ouest", name: "Sud-Ouest", defaultCity: "Buea" },
  { id: "sud", name: "Sud", defaultCity: "Ebolowa" },
  { id: "est", name: "Est", defaultCity: "Bertoua" },
  { id: "adamaoua", name: "Adamaoua", defaultCity: "Ngaoundéré" },
  { id: "nord", name: "Nord", defaultCity: "Garoua" },
  { id: "extreme_nord", name: "Extrême-Nord", defaultCity: "Maroua" },
];

export const CAMEROON_CITIES = [
  { name: "Yaoundé", region: "Centre", deliveryFee: 1500, estimatedHours: "1h à 4h (Express)" },
  { name: "Douala", region: "Littoral", deliveryFee: 3000, estimatedHours: "24h (Agence)" },
  { name: "Bafoussam", region: "Ouest", deliveryFee: 3000, estimatedHours: "24h (Agence)" },
  { name: "Bamenda", region: "Nord-Ouest", deliveryFee: 4000, estimatedHours: "24h - 48h (Agence)" },
  { name: "Buea", region: "Sud-Ouest", deliveryFee: 3500, estimatedHours: "24h - 48h (Agence)" },
  { name: "Limbé", region: "Sud-Ouest", deliveryFee: 3500, estimatedHours: "24h - 48h (Agence)" },
  { name: "Kribi", region: "Sud", deliveryFee: 3000, estimatedHours: "24h (Agence)" },
  { name: "Ebolowa", region: "Sud", deliveryFee: 3000, estimatedHours: "24h (Agence)" },
  { name: "Bertoua", region: "Est", deliveryFee: 4000, estimatedHours: "24h - 48h (Agence)" },
  { name: "Ngaoundéré", region: "Adamaoua", deliveryFee: 4500, estimatedHours: "24h - 48h (Touristique)" },
  { name: "Garoua", region: "Nord", deliveryFee: 5000, estimatedHours: "48h (Touristique)" },
  { name: "Maroua", region: "Extrême-Nord", deliveryFee: 5000, estimatedHours: "48h (Touristique)" },
  { name: "Dschang", region: "Ouest", deliveryFee: 3000, estimatedHours: "24h (Agence)" },
  { name: "Foumban", region: "Ouest", deliveryFee: 3500, estimatedHours: "24h (Agence)" },
  { name: "Mbalmayo", region: "Centre", deliveryFee: 2500, estimatedHours: "Même jour" },
  { name: "Bafia", region: "Centre", deliveryFee: 3000, estimatedHours: "Même jour" },
  { name: "Edéa", region: "Littoral", deliveryFee: 3000, estimatedHours: "24h (Agence)" },
  { name: "Soa", region: "Centre", deliveryFee: 2000, estimatedHours: "2h à 4h" },
];

export const PAYMENT_METHODS = [
  {
    id: "MOMO",
    name: "MTN Mobile Money (MoMo)",
    shortName: "MTN MoMo",
    badgeColor: "bg-yellow-400 text-yellow-950",
    description: "Paiement instantané via votre compte MTN MoMo Cameroun (*126#).",
    instructions: "Effectuez votre transfert au numéro officiel Fabiano Telecom : 695 35 66 40 (Nom: Fabiano Telecom). Entrez votre numéro de transaction après paiement.",
    icon: "Smartphone",
  },
  {
    id: "ORANGE_MONEY",
    name: "Orange Money Cameroun",
    shortName: "Orange Money",
    badgeColor: "bg-orange-500 text-white",
    description: "Paiement sécurisé via Orange Money (*150#).",
    instructions: "Effectuez votre transfert au compte marchand Orange Money officiel. Entrez la référence du SMS de confirmation.",
    icon: "Smartphone",
  },
  {
    id: "CASH_ON_DELIVERY",
    name: "Paiement à la livraison",
    shortName: "À la livraison",
    badgeColor: "bg-emerald-600 text-white",
    description: "Réglez en espèces à réception du colis (Disponible uniquement à Yaoundé).",
    instructions: "Préparez l'appoint en espèces lors de l'arrivée du coursier Fabiano Telecom.",
    icon: "Banknote",
  },
  {
    id: "IN_STORE",
    name: "Paiement en boutique (Avenue Kennedy)",
    shortName: "En boutique",
    badgeColor: "bg-blue-600 text-white",
    description: "Retrait et règlement directement au comptoir de notre boutique Avenue Kennedy.",
    instructions: "Votre produit est réservé 48h. Présentez votre numéro de commande au comptoir.",
    icon: "Store",
  },
  {
    id: "BANK_TRANSFER",
    name: "Virement / Versement Bancaire",
    shortName: "Virement bancaire",
    badgeColor: "bg-slate-700 text-white",
    description: "Pour les entreprises et commandes en gros (UBA, Afriland, Express Union).",
    instructions: "Les coordonnées RIB vous seront communiquées immédiatement sur la confirmation.",
    icon: "Building2",
  },
];

export const DELIVERY_TYPES = [
  {
    id: "STORE_PICKUP",
    name: "Retrait en boutique (Gratuit)",
    description: "Venez récupérer votre commande à la boutique Avenue Kennedy, Yaoundé.",
    fee: 0,
    estimated: "Disponible immédiatement ou sous 2h",
  },
  {
    id: "YAOUNDE_DELIVERY",
    name: "Livraison coursier express Yaoundé",
    description: "Livraison rapide à domicile ou au bureau par nos coursiers dédiés.",
    fee: 1500,
    estimated: "1h à 4h après confirmation",
  },
  {
    id: "REGIONAL_SHIPPING",
    name: "Expédition régionale sécurisée (10 Régions)",
    description: "Colis scellé expédié par agence de transport (Touristique, Buca, Finexs, etc.).",
    fee: 3000,
    estimated: "24h à 48h selon la région",
  },
];

export const ORDER_STATUSES: Record<string, { label: string; color: string; step: number }> = {
  PENDING: { label: "En attente de confirmation", color: "bg-amber-100 text-amber-800 border-amber-300", step: 1 },
  CONFIRMED: { label: "Commande confirmée", color: "bg-blue-100 text-blue-800 border-blue-300", step: 2 },
  PREPARING: { label: "En cours de préparation", color: "bg-indigo-100 text-indigo-800 border-indigo-300", step: 3 },
  SHIPPED: { label: "Expédiée en agence / En cours de route", color: "bg-purple-100 text-purple-800 border-purple-300", step: 4 },
  IN_TRANSIT: { label: "En cours de livraison finale", color: "bg-cyan-100 text-cyan-800 border-cyan-300", step: 4 },
  DELIVERED: { label: "Livrée avec succès", color: "bg-emerald-100 text-emerald-800 border-emerald-300", step: 5 },
  CANCELLED: { label: "Annulée", color: "bg-rose-100 text-rose-800 border-rose-300", step: 0 },
};

export const PAYMENT_STATUSES: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Paiement en attente", color: "bg-amber-100 text-amber-800" },
  PAID: { label: "Payé & Validé", color: "bg-emerald-100 text-emerald-800" },
  FAILED: { label: "Échec de paiement", color: "bg-rose-100 text-rose-800" },
  REFUNDED: { label: "Remboursé", color: "bg-purple-100 text-purple-800" },
  CANCELLED: { label: "Paiement annulé", color: "bg-slate-100 text-slate-800" },
};

export const ADMIN_ROLES = [
  { id: "SUPER_ADMIN", name: "Super Administrateur", description: "Accès total à toutes les fonctionnalités et paramètres." },
  { id: "STOCK_MANAGER", name: "Gestionnaire de Stock", description: "Gestion des produits, stocks, arrivages et mouvements." },
  { id: "SELLER", name: "Vendeur / Commercial", description: "Gestion des commandes, clients, ventes et devis." },
  { id: "DELIVERY_PERSON", name: "Livreur / Expéditions", description: "Suivi des expéditions, livreurs et statuts de livraison." },
];
