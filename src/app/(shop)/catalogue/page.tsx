"use client";

import React, { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Filter,
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  Sparkles,
  Smartphone,
  RefreshCw,
} from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import MarketReferenceCard from "@/components/shop/MarketReferenceCard";
import { formatFCFA } from "@/lib/whatsapp";

const normalizeSearchText = (value: unknown) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr")
    .trim();

function CatalogueContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters state initialized from URL params
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get("brand") || "");
  const [selectedCondition, setSelectedCondition] = useState(searchParams.get("condition") || "");
  const [promoOnly, setPromoOnly] = useState(searchParams.get("isPromo") === "true");
  const [newOnly, setNewOnly] = useState(searchParams.get("isNew") === "true");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "featured");
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(2000000);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync state with URL params when they change
  useEffect(() => {
    const s = searchParams.get("search") || "";
    const c = searchParams.get("category") || "";
    const b = searchParams.get("brand") || "";
    const condition = searchParams.get("condition") || "";
    const sort = searchParams.get("sort") || "featured";
    const isP = searchParams.get("isPromo") === "true";
    const isN = searchParams.get("isNew") === "true";

    setSearch(s);
    setSelectedCategory(c);
    setSelectedBrand(b);
    setSelectedCondition(condition);
    setSortBy(sort);
    setPromoOnly(isP);
    setNewOnly(isN);
  }, [searchParams]);

  // Fetch initial data
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [prodRes, catRes, brandRes, referenceRes] = await Promise.all([
          fetch("/api/products?limit=100"),
          fetch("/api/categories"),
          fetch("/api/brands"),
          fetch("/api/catalogue-reference"),
        ]);
        const prodData = await prodRes.json();
        const catData = await catRes.json();
        const brandData = await brandRes.json();
        const referenceData = await referenceRes.json();

        // API endpoints may return { error } instead of arrays when the database is
        // temporarily unavailable. Keep the static market catalogue usable regardless.
        const storeProducts = Array.isArray(prodData?.products) ? prodData.products : [];
        const databaseCategories = Array.isArray(catData) ? catData : [];
        const databaseBrands = Array.isArray(brandData) ? brandData : [];
        const referenceProductList = Array.isArray(referenceData?.products) ? referenceData.products : [];
        const referenceCategoryList = Array.isArray(referenceData?.categories) ? referenceData.categories : [];
        const referenceBrandList = Array.isArray(referenceData?.brands) ? referenceData.brands : [];
        const referenceCategories = new Map(
          referenceCategoryList.map((category: any) => [category.slug, category])
        );
        const referenceBrands = new Map(
          referenceBrandList.map((brand: any) => [brand.slug, brand])
        );
        const marketProducts = referenceProductList.map((item: any) => {
          // The API already returns brand/category objects; the JSON source stores strings.
          // Accept both shapes so reference products never pass objects as React text.
          const categoryValue =
            typeof item.category === "object" ? item.category?.slug : item.category;
          const category =
            (typeof item.category === "object" && item.category?.name
              ? item.category
              : referenceCategories.get(categoryValue)) || {
              name: categoryValue || "Autre",
              slug: categoryValue || "autre",
            };

          const brandName =
            typeof item.brand === "object" ? item.brand?.name : item.brand;
          const brandSlug = String(brandName || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
          const brand =
            (typeof item.brand === "object" && item.brand?.name
              ? item.brand
              : referenceBrands.get(brandSlug)) || {
              name: brandName || "Autre",
              slug: brandSlug || "autre",
            };

          return {
            ...item,
            brand,
            category,
            sku: item.id,
            slug: item.id,
            model: item.variant || "",
            observedAt: item.observedAt || null,
            note: item.note || null,
            referenceCode: item.referenceCode || item.id,
            stock: 0,
            price: item.observedPrice || 0,
            promoPrice: null,
            isPromo: false,
            isNew: false,
            isFeatured: false,
            createdAt: item.observedAt ? new Date(item.observedAt).toISOString() : new Date().toISOString(),
            warranty: "À confirmer",
            condition: String(item.condition || "").toLowerCase().includes("reconditionné")
              ? "Reconditionné"
              : String(item.condition || "").toLowerCase().includes("confirmer")
                ? "À confirmer"
                : "Neuf",
            catalogReviewRequired: true,
            isMarketReference: true,
          };
        });

        // Public catalogue: show curated market references first. Repeated or missing
        // photos from legacy database products are excluded from the grid; the records
        // remain untouched in the database and available to the administration.
        const seenImageUrls = new Set<string>();
        const uniqueMarketProducts = marketProducts.filter((product: any) => {
          const imageUrl = typeof product.imageUrl === "string" ? product.imageUrl.trim() : "";
          if (!imageUrl) return true;
          const normalized = imageUrl.split("?")[0].replace(/\\/+/g, "/").toLowerCase();
          if (seenImageUrls.has(normalized)) return false;
          seenImageUrls.add(normalized);
          return true;
        });

        const uniqueStoreProducts = storeProducts.filter((product: any) => {
          const primaryImage = product.images?.find((image: any) => image.isPrimary) || product.images?.[0];
          const imageUrl = typeof primaryImage?.url === "string" ? primaryImage.url.trim() : "";
          if (!imageUrl) return false;
          const normalized = imageUrl.split("?")[0].replace(/\\/+/g, "/").toLowerCase();
          if (seenImageUrls.has(normalized)) return false;
          seenImageUrls.add(normalized);
          return true;
        });

        // Market reference images and products take precedence over legacy records.
        const allProducts = [...uniqueMarketProducts, ...uniqueStoreProducts];
        setProducts(allProducts);

        // Build facets from the products actually displayed, not from empty DB records.
        const categoryLookup = new Map<string, any>();
        [...databaseCategories, ...referenceCategoryList].forEach((category: any) => {
          if (category?.slug) categoryLookup.set(category.slug, category);
        });
        const categoryCounts = new Map<string, number>();
        allProducts.forEach((product: any) => {
          const slug = product.category?.slug || "";
          if (slug) categoryCounts.set(slug, (categoryCounts.get(slug) || 0) + 1);
        });
        setCategories(Array.from(categoryCounts.entries())
          .map(([slug, count]) => ({
            ...(categoryLookup.get(slug) || {}),
            id: categoryLookup.get(slug)?.id || slug,
            slug,
            name: categoryLookup.get(slug)?.name || slug,
            _count: { products: count },
          }))
          .sort((a, b) => a.name.localeCompare(b.name, "fr")));

        const brandLookup = new Map<string, any>();
        [...databaseBrands, ...referenceBrandList].forEach((brand: any) => {
          if (brand?.slug) brandLookup.set(brand.slug, brand);
        });
        const brandCounts = new Map<string, number>();
        allProducts.forEach((product: any) => {
          const slug = product.brand?.slug || "";
          if (slug) brandCounts.set(slug, (brandCounts.get(slug) || 0) + 1);
        });
        setBrands(Array.from(brandCounts.entries())
          .map(([slug, count]) => ({
            ...(brandLookup.get(slug) || {}),
            id: brandLookup.get(slug)?.id || slug,
            slug,
            name: brandLookup.get(slug)?.name || slug,
            _count: { products: count },
          }))
          .sort((a, b) => a.name.localeCompare(b.name, "fr")));
      } catch (e) {
        console.error("Failed to load catalog data", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter and sort products on client for maximum snappiness
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search
        if (search.trim()) {
          const q = normalizeSearchText(search);
          const searchable = [
            p.name, p.sku, p.brand?.name, p.model, p.variant,
            p.category?.name, p.description, p.shortDesc,
          ].map(normalizeSearchText);
          if (!searchable.some((value) => value.includes(q))) return false;
        }

        // Category
        if (selectedCategory && p.category?.slug !== selectedCategory) {
          return false;
        }

        // Brand
        if (selectedBrand && p.brand?.slug !== selectedBrand) {
          return false;
        }

        // Condition
        if (selectedCondition && p.condition !== selectedCondition) {
          return false;
        }

        // Promo
        if (promoOnly && !p.isPromo) {
          return false;
        }

        // New
        if (newOnly && !p.isNew) {
          return false;
        }

        // In Stock
        if (inStockOnly && Number(p.stock || 0) <= 0) {
          return false;
        }

        // Max Price
        const effectivePrice = Number(p.promoPrice && p.promoPrice > 0 ? p.promoPrice : p.price || 0);
        if (effectivePrice < minPrice || effectivePrice > maxPrice) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = a.promoPrice && a.promoPrice > 0 ? a.promoPrice : a.price;
        const priceB = b.promoPrice && b.promoPrice > 0 ? b.promoPrice : b.price;

        if (sortBy === "price_asc") return priceA - priceB;
        if (sortBy === "price_desc") return priceB - priceA;
        if (sortBy === "newest") return new Date(b.observedAt || b.createdAt).getTime() - new Date(a.observedAt || a.createdAt).getTime();
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [
    products,
    search,
    selectedCategory,
    selectedBrand,
    selectedCondition,
    promoOnly,
    newOnly,
    inStockOnly,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const conditionOptions = Array.from(
    new Set(products.map((product) => product.condition).filter(Boolean))
  ).sort((a, b) => String(a).localeCompare(String(b), "fr"));
  const hasPromotions = products.some((product) => product.isPromo === true);
  const hasNewProducts = products.some((product) => product.isNew === true);
  const hasInStockProducts = products.some((product) => Number(product.stock || 0) > 0);

  const clearAllFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSelectedBrand("");
    setSelectedCondition("");
    setPromoOnly(false);
    setNewOnly(false);
    setInStockOnly(false);
    setMinPrice(0);
    setMaxPrice(2000000);
    setSortBy("featured");
    router.push("/catalogue");
  };

  const hasActiveFilters =
    search ||
    selectedCategory ||
    selectedBrand ||
    selectedCondition ||
    promoOnly ||
    newOnly ||
    inStockOnly ||
    minPrice > 0 ||
    maxPrice < 2000000;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-7">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 rounded-3xl border border-slate-200 bg-gradient-to-r from-white to-slate-50 px-5 py-6 sm:px-7 sm:py-7">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-blue-600">Téléphonie · Informatique · Électronique</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-950 tracking-tight">
            Catalogue Produits & Accessoires
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Explorez les références du marché camerounais. Prix et disponibilité chez Fabiano Telecom à confirmer avant commande.
          </p>
        </div>

        {/* Mobile Filter Toggle */}
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="lg:hidden flex items-center justify-center space-x-2 rounded-xl bg-slate-900 text-white px-4 py-2.5 text-xs font-bold shadow"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filtres & Marques ({filteredProducts.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-8">
        {/* DESKTOP SIDEBAR FILTERS */}
        <aside className="hidden lg:block space-y-6">
          <div className="bg-white p-5 rounded-2xl shadow-[0_8px_30px_rgba(16,24,40,.045)] border border-slate-200/80 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900 flex items-center space-x-1.5">
                <Filter className="h-4 w-4 text-blue-600" />
                <span>Filtres de recherche</span>
              </span>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Réinitialiser
                </button>
              )}
            </div>

            {/* Keyword Search */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Recherche par mot-clé
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="iPhone, Tecno, chargeur..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-3 pr-8 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Quick Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={promoOnly}
                  disabled={!hasPromotions}
                  onChange={(e) => setPromoOnly(e.target.checked)}
                  className="rounded text-red-600 focus:ring-red-500 h-4 w-4 disabled:opacity-40"
                />
                <span className={hasPromotions ? "text-red-600 font-bold" : "text-slate-400"}>🔥 Promotions {hasPromotions ? "" : "(aucune actuellement)"}</span>
              </label>
              <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newOnly}
                  disabled={!hasNewProducts}
                  onChange={(e) => setNewOnly(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 h-4 w-4 disabled:opacity-40"
                />
                <span className={hasNewProducts ? "" : "text-slate-400"}>Nouveautés {hasNewProducts ? "" : "(aucune actuellement)"}</span>
              </label>
              <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  disabled={!hasInStockProducts}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4 disabled:opacity-40"
                />
                <span className={hasInStockProducts ? "" : "text-slate-400"}>En stock à Yaoundé {hasInStockProducts ? "" : "(stock à confirmer)"}</span>
              </label>
            </div>

            {/* Categories */}
            <div className="pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 block mb-2">Catégories</label>
              <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                    selectedCategory === ""
                      ? "bg-blue-600 text-white font-bold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Toutes les catégories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition flex items-center justify-between ${
                      selectedCategory === cat.slug
                        ? "bg-blue-600 text-white font-bold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[10px] opacity-70">
                      {cat._count?.products || ""}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 block mb-2">Marques</label>
              <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                <button
                  onClick={() => setSelectedBrand("")}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                    selectedBrand === ""
                      ? "bg-blue-600 text-white font-bold"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Toutes les marques
                </button>
                {brands.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBrand(b.slug)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                      selectedBrand === b.slug
                        ? "bg-blue-600 text-white font-bold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>Prix minimum :</span>
                  <span className="text-blue-600">{formatFCFA(minPrice)}</span>
                </div>
                <input type="range" min={0} max={1000000} step={5000} value={minPrice}
                  onChange={(e) => setMinPrice(Math.min(maxPrice, parseInt(e.target.value, 10)))}
                  className="w-full accent-blue-600 cursor-pointer" />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                  <span>Prix maximum :</span>
                  <span className="text-blue-600">{formatFCFA(maxPrice)}</span>
                </div>
                <input type="range" min={Math.max(5000, minPrice)} max={2000000} step={5000} value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-600 cursor-pointer" />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1"><span>5 000 FCFA</span><span>2 000 000 FCFA</span></div>
              </div>
            </div>

            {/* Condition */}
            <div className="pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 block mb-2">État du produit</label>
              <div className="space-y-1">
                {["", ...conditionOptions].map((cond) => (
                  <button
                    key={cond}
                    onClick={() => setSelectedCondition(cond)}
                    className={`w-full text-left px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                      selectedCondition === cond
                        ? "bg-slate-900 text-white font-bold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {cond === "" ? "Tous les états" : cond}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* PRODUCTS MAIN CONTENT */}
        <main className="min-w-0 space-y-6">
          {/* Top Bar: Count & Sort */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-600">
              <span className="font-bold text-slate-900">{filteredProducts.length}</span> produit{filteredProducts.length > 1 ? "s" : ""} trouvé{filteredProducts.length > 1 ? "s" : ""}
            </p>

            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-500 font-medium">Trier par :</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="featured">Populaires & En vedette</option>
                <option value="newest">Nouveautés récentes</option>
                <option value="price_asc">Prix croissant (Moins cher)</option>
                <option value="price_desc">Prix décroissant (Haut de gamme)</option>
              </select>
            </div>
          </div>

          {/* Active Filter Tags */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">Filtres actifs :</span>
              {search && (
                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">
                  <span>Recherche: {search}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSearch("")} />
                </span>
              )}
              {selectedCategory && (
                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">
                  <span>Catégorie: {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedCategory("")} />
                </span>
              )}
              {selectedBrand && (
                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">
                  <span>Marque: {brands.find((b) => b.slug === selectedBrand)?.name || selectedBrand}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedBrand("")} />
                </span>
              )}
              {selectedCondition && (
                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                  <span>État : {selectedCondition}</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setSelectedCondition("")} />
                </span>
              )}
              {promoOnly && (
                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-medium">
                  <span>Promotions</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setPromoOnly(false)} />
                </span>
              )}
              {newOnly && (
                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">
                  <span>Nouveautés</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setNewOnly(false)} />
                </span>
              )}
              {inStockOnly && (
                <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-medium">
                  <span>En stock</span>
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setInStockOnly(false)} />
                </span>
              )}
              <button
                onClick={clearAllFilters}
                className="text-xs text-slate-500 hover:text-slate-800 underline ml-2"
              >
                Tout effacer
              </button>
            </div>
          )}

          {/* Product Grid */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <RefreshCw className="h-8 w-8 text-blue-600 animate-spin" />
              <p className="text-xs font-semibold text-slate-500">Chargement du catalogue Fabiano Telecom...</p>
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                product.isMarketReference
                  ? <MarketReferenceCard key={product.id} product={product} />
                  : <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 space-y-4">
              <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <Search className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Aucun produit ne correspond à vos filtres</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Essayez d'élargir votre recherche, de changer de catégorie ou de réinitialiser vos critères.
              </p>
              <button
                onClick={clearAllFilters}
                className="rounded-xl bg-blue-600 text-white px-5 py-2.5 text-xs font-bold hover:bg-blue-700 transition"
              >
                Afficher tous les produits
              </button>
            </div>
          )}
        </main>
      </div>

      {/* MOBILE FILTERS MODAL */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm lg:hidden flex justify-end">
          <div className="w-full max-w-xs bg-white h-full p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-900">Filtres</span>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Keyword Search */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Recherche</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Modèle..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              />
            </div>

            {/* Categories */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">Catégorie</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              >
                <option value="">Toutes</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Brands */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">Marque</label>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              >
                <option value="">Toutes les marques</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.slug}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">État du produit</label>
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs"
              >
                <option value="">Tous les états</option>
                {conditionOptions.map((condition) => (
                  <option key={condition} value={condition}>{condition}</option>
                ))}
              </select>
            </div>

            {/* Price filter */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                  <label htmlFor="mobile-min-price">Prix minimum</label>
                  <span className="text-blue-600">{formatFCFA(minPrice)}</span>
                </div>
                <input id="mobile-min-price" type="range" min={0} max={1000000} step={5000} value={minPrice}
                  onChange={(e) => setMinPrice(Math.min(maxPrice, parseInt(e.target.value, 10)))}
                  className="w-full cursor-pointer accent-blue-600" />
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                  <label htmlFor="mobile-max-price">Prix maximum</label>
                  <span className="text-blue-600">{formatFCFA(maxPrice)}</span>
                </div>
                <input id="mobile-max-price" type="range" min={Math.max(5000, minPrice)} max={2000000} step={5000} value={maxPrice}
                  onChange={(e) => setMaxPrice(parseInt(e.target.value, 10))}
                  className="w-full cursor-pointer accent-blue-600" />
                <div className="mt-1 flex justify-between text-[10px] text-slate-400"><span>5 000 FCFA</span><span>2 000 000 FCFA</span></div>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={promoOnly}
                  disabled={!hasPromotions}
                  onChange={(e) => setPromoOnly(e.target.checked)}
                  className="rounded text-red-600 disabled:opacity-40"
                />
                <span className={hasPromotions ? "text-red-600 font-bold" : "text-slate-400"}>Promotions {hasPromotions ? "" : "(aucune actuellement)"}</span>
              </label>
              <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={newOnly}
                  disabled={!hasNewProducts}
                  onChange={(e) => setNewOnly(e.target.checked)}
                  className="rounded text-blue-600 disabled:opacity-40"
                />
                <span className={hasNewProducts ? "" : "text-slate-400"}>Nouveautés {hasNewProducts ? "" : "(aucune actuellement)"}</span>
              </label>
              <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  disabled={!hasInStockProducts}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-emerald-600 disabled:opacity-40"
                />
                <span className={hasInStockProducts ? "" : "text-slate-400"}>En stock {hasInStockProducts ? "" : "(stock à confirmer)"}</span>
              </label>
            </div>

            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full py-3 rounded-xl bg-blue-600 text-white text-xs font-bold shadow"
            >
              Voir les {filteredProducts.length} résultats
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CataloguePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-3 text-xs text-slate-500 font-medium">Chargement du catalogue Fabiano Telecom...</p>
        </div>
      }
    >
      <CatalogueContent />
    </Suspense>
  );
}
