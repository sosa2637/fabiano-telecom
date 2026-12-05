import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { SITE_INFO } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fabiano Telecom | Téléphones & Accessoires - Avenue Kennedy, Yaoundé",
  description:
    "Boutique officielle Fabiano Telecom à Yaoundé (Avenue Kennedy). Vente de smartphones neufs et reconditionnés garantis (iPhone, Samsung, Tecno, Infinix), accessoires certifiés et expédition rapide dans les 10 régions du Cameroun.",
  keywords: [
    "Fabiano Telecom",
    "Téléphone Yaoundé",
    "Avenue Kennedy",
    "iPhone Cameroun",
    "Samsung Galaxy Yaoundé",
    "Tecno Camon Cameroun",
    "Accessoires téléphone Yaoundé",
    "Boutique de téléphones Cameroun",
    "Livraison Douala Bafoussam Yaoundé",
    "MTN MoMo",
    "Orange Money",
  ],
  openGraph: {
    title: "Fabiano Telecom | Téléphones & Accessoires à Yaoundé",
    description: "Smartphones et accessoires officiels avec garantie. Retrait Avenue Kennedy ou expédition dans tout le Cameroun.",
    url: "https://fabianotelecom.cm",
    siteName: "Fabiano Telecom",
    locale: "fr_FR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-50 font-sans antialiased text-slate-900 selection:bg-blue-600 selection:text-white">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
