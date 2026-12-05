"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  MessageCircle,
  PhoneCall,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Star,
  MapPin,
  Share2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Zap,
  Info,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatFCFA, createProductWhatsAppUrl } from "@/lib/whatsapp";
import { SITE_INFO } from "@/lib/constants";
import ProductCard from "@/components/shop/ProductCard";
import ProductImage from "@/components/ui/ProductImage";

interface ProductDetailProps {
  product: any;
  similarProducts: any[];
}

export default function ProductDetailClient({
  product,
  similarProducts,
}: ProductDetailProps) {
  const { addItem } = useCart();

  // Images du produit triées par ordre d'affichage
  const imagesList =
    product.images && product.images.length > 0
      ? product.images.sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0))
      : [{ url: product.imageUrl || "", isPrimary: true }];

  // Index de l'image sélectionnée
  const primaryIndex = Math.max(
    0,
    imagesList.findIndex((img: any) => img.isPrimary)
  );
  const [selectedIdx, setSelectedIdx] = useState(primaryIndex);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const currentImage = imagesList[selectedIdx]?.url || "";

  const currentPrice =
    product.promoPrice && product.promoPrice > 0 ? product.promoPrice : product.price;
  const hasPromo =
    product.promoPrice && product.promoPrice > 0 && product.promoPrice < product.price;
  const discountAmount = hasPromo ? product.price - (product.promoPrice || 0) : 0;
  const discountPercent = hasPromo
    ? Math.round((discountAmount / product.price) * 100)
    : 0;

  const handlePrevImage = () => {
    setSelectedIdx((prev) => (prev > 0 ? prev - 1 : imagesList.length - 1));
  };

  const handleNextImage = () => {
    setSelectedIdx((prev) => (prev < imagesList.length - 1 ? prev + 1 : 0));
  };

  const handleAddToCart = () => {
    addItem(
      {
        id: product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        promoPrice: product.promoPrice,
        image: currentImage,
        storage: product.storage,
        color: product.color,
        brandName: product.brand?.name,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const whatsappUrl = createProductWhatsAppUrl({
    productName: product.name,
    model: product.model,
    color: product.color,
    storage: product.storage,
    price: product.price,
    promoPrice: product.promoPrice,
    quantity,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb & Share */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200/60">
        <nav className="flex items-center space-x-2 text-xs text-slate-500 overflow-x-auto">
          <Link href="/" className="hover:text-blue-600 transition whitespace-nowrap">
            Accueil
          </Link>
          <span>/</span>
          <Link href="/catalogue" className="hover:text-blue-600 transition whitespace-nowrap">
            Catalogue
          </Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                href={`/catalogue?category=${product.category.slug}`}
                className="hover:text-blue-600 transition whitespace-nowrap"
              >
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-slate-900 font-bold truncate max-w-xs">
            {product.name}
          </span>
        </nav>

        <button
          onClick={handleShare}
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm transition self-start sm:self-auto"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-600">Lien copié !</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" />
              <span>Partager ce produit</span>
            </>
          )}
        </button>
      </div>

      {/* Main Product Presentation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Gallery Component */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-white p-6 shadow-sm border border-slate-200/80 flex items-center justify-center group">
            {/* Promo Tag */}
            {hasPromo && (
              <span className="absolute top-4 left-4 z-10 inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider bg-orange-600 text-white shadow-md">
                <Zap className="h-3.5 w-3.5 fill-current" />
                <span>Économisez {formatFCFA(discountAmount)} (-{discountPercent}%)</span>
              </span>
            )}

            {/* Condition badge */}
            <span
              className={`absolute top-4 right-4 z-10 px-3 py-1 rounded-xl text-xs font-bold border shadow-sm ${
                product.condition === "Neuf"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-slate-900 text-white border-transparent"
              }`}
            >
              {product.condition}
            </span>

            {/* Main Interactive Image */}
            <div
              onClick={() => setLightboxOpen(true)}
              className="w-full h-full flex items-center justify-center cursor-zoom-in"
              title="Cliquer pour agrandir"
            >
              <ProductImage
                src={currentImage}
                alt={product.name}
                className="max-h-[85%] max-w-[85%] object-contain"
                priority={true}
              />
            </div>

            {/* Enlarge button overlay */}
            <button
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-4 right-4 p-2.5 rounded-2xl bg-slate-900/80 hover:bg-blue-600 text-white backdrop-blur-sm shadow-md transition opacity-0 group-hover:opacity-100"
              title="Agrandir en haute définition"
            >
              <Maximize2 className="h-4 w-4" />
            </button>

            {/* Prev / Next Arrows */}
            {imagesList.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevImage();
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-2xl bg-white/90 hover:bg-blue-600 hover:text-white text-slate-700 shadow-md border border-slate-200 transition"
                  aria-label="Image précédente"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextImage();
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-2xl bg-white/90 hover:bg-blue-600 hover:text-white text-slate-700 shadow-md border border-slate-200 transition"
                  aria-label="Image suivante"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            {/* Counter */}
            {imagesList.length > 1 && (
              <div className="absolute bottom-4 left-4 px-2.5 py-1 rounded-lg bg-slate-900/60 text-white text-[11px] font-mono backdrop-blur-sm">
                {selectedIdx + 1} / {imagesList.length}
              </div>
            )}
          </div>

          {/* Thumbnails Row */}
          {imagesList.length > 1 && (
            <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-thin">
              {imagesList.map((img: any, idx: number) => (
                <button
                  key={img.id || idx}
                  onClick={() => setSelectedIdx(idx)}
                  className={`relative h-20 w-20 flex-shrink-0 rounded-2xl overflow-hidden bg-white p-1.5 border transition ${
                    selectedIdx === idx
                      ? "border-blue-600 ring-2 ring-blue-600/30 shadow-md"
                      : "border-slate-200 hover:border-slate-300 opacity-70 hover:opacity-100"
                  }`}
                >
                  <ProductImage
                    src={img.url}
                    alt={`${product.name} miniature ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                  {img.isPrimary && (
                    <span className="absolute bottom-1 right-1 h-2 w-2 rounded-full bg-blue-600"></span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details & Commercial CTAs */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2.5">
              <span className="px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                {product.brand?.name || "Original Fabiano"}
              </span>
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">
                {product.condition}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                SKU: {product.sku}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              {product.name}
            </h1>

            {product.shortDesc && (
              <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                {product.shortDesc}
              </p>
            )}
          </div>

          {/* Price Box */}
          <div className="bg-gradient-to-r from-slate-50 to-blue-50/30 p-5 rounded-3xl border border-slate-200/80 flex items-center justify-between">
            <div>
              <p className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                {formatFCFA(currentPrice)}
              </p>
              {hasPromo && (
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-sm text-slate-400 line-through">
                    {formatFCFA(product.price)}
                  </span>
                  <span className="text-xs font-bold text-orange-600">
                    Remise spéciale en boutique
                  </span>
                </div>
              )}
            </div>

            <div className="text-right">
              {product.stock > 0 ? (
                <div>
                  <span className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>En stock ({product.stock} dispo)</span>
                  </span>
                  <p className="text-[11px] text-slate-500 mt-1 font-medium">
                    Boutique Avenue Kennedy
                  </p>
                </div>
              ) : (
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                  Sur commande
                </span>
              )}
            </div>
          </div>

          {/* Key Attributes Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {product.storage && (
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Stockage</span>
                <span className="font-black text-slate-900 text-sm mt-0.5 block">{product.storage}</span>
              </div>
            )}
            {product.ram && (
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Mémoire RAM</span>
                <span className="font-black text-slate-900 text-sm mt-0.5 block">{product.ram}</span>
              </div>
            )}
            {product.color && (
              <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Couleur</span>
                <span className="font-bold text-slate-900 text-sm mt-0.5 truncate block">
                  {product.color}
                </span>
              </div>
            )}
            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Garantie</span>
              <span className="font-bold text-slate-900 text-sm mt-0.5 block">
                {product.warranty}
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-center space-x-4">
              <span className="text-xs font-bold text-slate-700">Quantité désirée :</span>
              <div className="flex items-center border border-slate-200 rounded-2xl bg-white shadow-sm">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-l-2xl font-bold transition"
                >
                  -
                </button>
                <span className="px-4 py-2 text-xs font-black text-slate-900">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-r-2xl font-bold transition"
                >
                  +
                </button>
              </div>
            </div>

            {/* Main Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                className={`w-full py-4 px-4 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 shadow-lg transition ${
                  added
                    ? "bg-emerald-600 text-white shadow-emerald-600/20"
                    : "bg-slate-900 text-white hover:bg-blue-600 shadow-slate-900/20"
                }`}
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Ajouté au panier avec succès !</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>Ajouter au panier</span>
                  </>
                )}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 px-4 rounded-2xl bg-[#25D366] text-white hover:bg-[#128C7E] text-xs sm:text-sm font-bold flex items-center justify-center space-x-2 shadow-lg shadow-[#25D366]/20 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Commander sur WhatsApp</span>
              </a>
            </div>

            {/* Advisor Call Button */}
            <a
              href="tel:+237695356640"
              className="w-full py-3 px-4 rounded-2xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center justify-center space-x-2 transition"
            >
              <PhoneCall className="h-4 w-4 text-blue-600" />
              <span>Appeler un conseiller Fabiano (+237 6 95 35 66 40)</span>
            </a>
          </div>

          {/* Delivery & Reassurance */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200/80 space-y-3.5 text-xs">
            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-orange-100 text-orange-600 flex-shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <strong className="text-slate-900 block font-bold">Retrait Immédiat en Boutique :</strong>
                <span className="text-slate-600">
                  Gratuit au comptoir Avenue Kennedy, Yaoundé. Venez tester votre téléphone sur place.
                </span>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-600 flex-shrink-0">
                <Truck className="h-4 w-4" />
              </div>
              <div>
                <strong className="text-slate-900 block font-bold">Livraison Yaoundé & Expédition 10 Régions :</strong>
                <span className="text-slate-600">
                  Coursier moto rapide à Yaoundé (1 500 FCFA) ou expédition sécurisée sous 24h par agence (Buca, Touristique Express, Finexs) dans tout le Cameroun.
                </span>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600 flex-shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <strong className="text-slate-900 block font-bold">Garantie & Facture Officielle :</strong>
                <span className="text-slate-600">
                  Garantie {product.warranty} avec facture authentique remise à l'achat.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Technical Specifications */}
      <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-200/80 space-y-6">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Description & Fiche Technique Détaillée
        </h2>
        <div className="prose prose-sm text-slate-700 leading-relaxed max-w-none whitespace-pre-line text-xs sm:text-sm">
          {product.description}
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts && similarProducts.length > 0 && (
        <div className="space-y-6 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Produits Similaires Recommandés
            </h2>
            <Link
              href="/catalogue"
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Voir tout le catalogue →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {similarProducts.map((sim: any) => (
              <ProductCard key={sim.id} product={sim} />
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center justify-center"
          >
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-12 right-0 p-2 text-white hover:text-orange-400 transition"
              aria-label="Fermer"
            >
              <X className="h-7 w-7" />
            </button>

            <div className="relative w-full max-h-[80vh] flex items-center justify-center p-4">
              <img
                src={currentImage}
                alt={product.name}
                className="max-h-[75vh] max-w-full object-contain rounded-2xl shadow-2xl"
              />

              {imagesList.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 p-3 rounded-full bg-slate-900/70 hover:bg-blue-600 text-white transition"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 p-3 rounded-full bg-slate-900/70 hover:bg-blue-600 text-white transition"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>

            <p className="text-xs text-slate-300 font-semibold mt-2">
              {product.name} — Photo {selectedIdx + 1} / {imagesList.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
