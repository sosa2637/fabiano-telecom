"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Smartphone,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Check,
  X,
  RefreshCw,
  Eye,
  AlertCircle,
  Download,
  Upload,
  Star,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  CheckCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Layers,
} from "lucide-react";
import { formatFCFA } from "@/lib/whatsapp";
import ProductImage from "@/components/ui/ProductImage";

interface ImageItem {
  id?: string;
  url: string;
  publicId?: string | null;
  altText?: string | null;
  isPrimary: boolean;
  displayOrder: number;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [stockFilter, setStockFilter] = useState("ALL"); // ALL, IN_STOCK, LOW_STOCK, OUT_OF_STOCK, PROMO, ACTIVE, INACTIVE
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Modal State (Create / Edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "specs" | "images">("general");
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  // Form Fields
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [promoPrice, setPromoPrice] = useState("");
  const [isPromo, setIsPromo] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isNew, setIsNew] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [categoryId, setCategoryId] = useState("");
  const [brandId, setBrandId] = useState("");
  const [stock, setStock] = useState("5");
  const [condition, setCondition] = useState("Neuf");
  const [warranty, setWarranty] = useState("1 an");
  const [storage, setStorage] = useState("128 Go");
  const [ram, setRam] = useState("6 Go");
  const [color, setColor] = useState("Noir");
  const [model, setModel] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");

  // Product Images Gallery State
  const [images, setImages] = useState<ImageItem[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  // CSV Import Modal State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvContent, setCsvContent] = useState("");
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<any>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/categories"),
        fetch("/api/brands"),
      ]);
      const p = await prodRes.json();
      const c = await catRes.json();
      const b = await brandRes.json();
      setProducts(p || []);
      setCategories(c || []);
      setBrands(b || []);
    } catch (e) {
      console.error("Load products error:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName("");
    setSku("");
    setPrice("");
    setPromoPrice("");
    setIsPromo(false);
    setIsFeatured(false);
    setIsNew(true);
    setIsActive(true);
    setCategoryId(categories[0]?.id || "");
    setBrandId(brands[0]?.id || "");
    setStock("5");
    setCondition("Neuf");
    setWarranty("1 an");
    setStorage("128 Go");
    setRam("6 Go");
    setColor("Noir");
    setModel("");
    setShortDesc("");
    setDescription("");
    setImages([]);
    setFormError("");
    setActiveTab("general");
    setModalOpen(true);
  };

  const openEditModal = (p: any) => {
    setEditingProduct(p);
    setName(p.name);
    setSku(p.sku);
    setPrice(p.price.toString());
    setPromoPrice(p.promoPrice ? p.promoPrice.toString() : "");
    setIsPromo(p.isPromo);
    setIsFeatured(p.isFeatured);
    setIsNew(p.isNew);
    setIsActive(p.isActive ?? true);
    setCategoryId(p.categoryId);
    setBrandId(p.brandId);
    setStock(p.stock.toString());
    setCondition(p.condition);
    setWarranty(p.warranty);
    setStorage(p.storage || "");
    setRam(p.ram || "");
    setColor(p.color || "");
    setModel(p.model || "");
    setShortDesc(p.shortDesc || "");
    setDescription(p.description || "");

    // Charger les photos
    const loadedImages = (p.images || []).map((img: any, idx: number) => ({
      id: img.id,
      url: img.url,
      publicId: img.publicId || null,
      altText: img.altText || p.name,
      isPrimary: img.isPrimary !== undefined ? img.isPrimary : idx === 0,
      displayOrder: typeof img.displayOrder === "number" ? img.displayOrder : idx,
    }));

    setImages(loadedImages);
    setFormError("");
    setActiveTab("general");
    setModalOpen(true);
  };

  // Image Management Handlers
  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    const isFirst = images.length === 0;
    const newImg: ImageItem = {
      url: newImageUrl.trim(),
      isPrimary: isFirst,
      displayOrder: images.length,
      altText: name || "Photo produit Fabiano Telecom",
    };
    setImages([...images, newImg]);
    setNewImageUrl("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Échec du téléversement");
      }

      const isFirst = images.length === 0;
      const newImg: ImageItem = {
        url: data.url,
        publicId: data.publicId,
        isPrimary: isFirst,
        displayOrder: images.length,
        altText: name || data.fileName || "Photo produit",
      };

      setImages([...images, newImg]);
    } catch (err: any) {
      alert(`Erreur upload : ${err.message}`);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleSetPrimary = (index: number) => {
    const updated = images.map((img, idx) => ({
      ...img,
      isPrimary: idx === index,
    }));
    setImages(updated);
  };

  const handleMoveImage = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const list = [...images];
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    // Réassigner les displayOrder
    const reordered = list.map((img, idx) => ({
      ...img,
      displayOrder: idx,
    }));
    setImages(reordered);
  };

  const handleDeleteImage = (index: number) => {
    if (!confirm("Voulez-vous supprimer cette photo ?")) return;

    const imgToDelete = images[index];
    const remaining = images.filter((_, idx) => idx !== index);

    // Si l'image supprimée était l'image principale, désigner automatiquement la première restante
    if (imgToDelete.isPrimary && remaining.length > 0) {
      remaining[0].isPrimary = true;
    }

    const reordered = remaining.map((img, idx) => ({
      ...img,
      displayOrder: idx,
    }));

    setImages(reordered);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError("");

    if (!name || !price || !categoryId || !brandId) {
      setFormError("Veuillez remplir les champs obligatoires (nom, prix, catégorie, marque).");
      setFormLoading(false);
      return;
    }

    // Assurer qu'au moins une image est principale si la liste n'est pas vide
    let finalImages = [...images];
    if (finalImages.length > 0 && !finalImages.some((img) => img.isPrimary)) {
      finalImages[0].isPrimary = true;
    }

    const payload = {
      name,
      sku: sku.trim() || undefined,
      price: parseFloat(price),
      promoPrice: promoPrice && promoPrice.trim() !== "" ? parseFloat(promoPrice) : null,
      isPromo: Boolean(isPromo),
      isFeatured: Boolean(isFeatured),
      isNew: Boolean(isNew),
      isActive: Boolean(isActive),
      categoryId,
      brandId,
      stock: parseInt(stock, 10) || 0,
      condition,
      warranty,
      storage: storage || null,
      ram: ram || null,
      color: color || null,
      model: model || null,
      shortDesc: shortDesc || null,
      description: description || name,
      images: finalImages,
    };

    try {
      if (editingProduct) {
        const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur modification");
      } else {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur création produit");
      }

      setModalOpen(false);
      loadData();
    } catch (err: any) {
      setFormError(err.message || "Impossible d'enregistrer le produit.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleToggleActive = async (p: any) => {
    try {
      await fetch(`/api/admin/products/${p.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      loadData();
    } catch (e) {
      alert("Erreur lors de la mise à jour du statut.");
    }
  };

  const handleDeleteProduct = async (id: string, prodName: string) => {
    if (!confirm(`Confirmez-vous la suppression définitive du produit "${prodName}" ?`)) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Erreur serveur lors de la suppression");
      loadData();
    } catch (e: any) {
      alert(e.message || "Erreur lors de la suppression.");
    }
  };

  // CSV Import Handler
  const handleImportCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvContent.trim()) return;

    setImporting(true);
    setImportResult(null);

    try {
      const res = await fetch("/api/admin/products/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvContent }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Erreur import");
      }

      setImportResult(data);
      loadData();
    } catch (err: any) {
      alert(`Erreur import : ${err.message}`);
    } finally {
      setImporting(false);
    }
  };

  const handleImportMarketCatalogue = async () => {
    if (!confirm("Importer les références du catalogue dans la gestion des produits ? Les références déjà présentes seront conservées sans écraser leurs prix ni leurs stocks.")) return;
    try {
      const response = await fetch("/api/admin/catalogue-reference/import", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Échec de l'import");
      alert(`Import terminé : ${result.created} produit(s) ajouté(s), ${result.skipped} déjà présent(s).`);
      await loadData();
    } catch (error: any) {
      alert(error.message || "Impossible d'importer le catalogue.");
    }
  };

  // Filtrage des produits
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCat && p.categoryId !== selectedCat) return false;
      if (selectedBrand && p.brandId !== selectedBrand) return false;

      if (stockFilter === "IN_STOCK" && p.stock <= 0) return false;
      if (stockFilter === "LOW_STOCK" && (p.stock > 3 || p.stock <= 0)) return false;
      if (stockFilter === "OUT_OF_STOCK" && p.stock > 0) return false;
      if (stockFilter === "PROMO" && !p.isPromo) return false;
      if (stockFilter === "ACTIVE" && p.isActive === false) return false;
      if (stockFilter === "INACTIVE" && p.isActive !== false) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.model && p.model.toLowerCase().includes(q)) ||
          p.brand?.name?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, selectedCat, selectedBrand, stockFilter, search]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Gestion du Catalogue Produits
          </h1>
          <p className="text-xs text-slate-500">
            {products.length} référence{products.length > 1 ? "s" : ""} au total • Fabiano Telecom Avenue Kennedy
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleImportMarketCatalogue}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition"
          >
            <Layers className="h-4 w-4" />
            <span>Importer le catalogue de référence</span>
          </button>

          <button
            onClick={() => {
              setCsvContent("");
              setImportResult(null);
              setImportModalOpen(true);
            }}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-sm transition"
          >
            <Upload className="h-4 w-4" />
            <span>Importer CSV</span>
          </button>

          <a
            href="/api/admin/products/export"
            download
            className="inline-flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
          >
            <Download className="h-4 w-4" />
            <span>Exporter CSV</span>
          </a>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Nouveau Produit</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200/80 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Recherche par nom, SKU, marque..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-3.5 pr-8 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
            />
            <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-slate-400" />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCat}
              onChange={(e) => {
                setSelectedCat(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Brand Filter */}
          <div>
            <select
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="">Toutes les marques</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Stock / Status Filter */}
          <div>
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <option value="ALL">Tous les stocks & statuts</option>
              <option value="IN_STOCK">En stock (disponible)</option>
              <option value="LOW_STOCK">Stock faible (≤ 3 restants)</option>
              <option value="OUT_OF_STOCK">Rupture de stock (0)</option>
              <option value="PROMO">En promotion</option>
              <option value="ACTIVE">Actifs uniquement</option>
              <option value="INACTIVE">Désactivés uniquement</option>
            </select>
          </div>
        </div>

        {/* Active Filters Summary */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <span>
            Affichage de <strong>{filteredProducts.length}</strong> résultat(s) sur{" "}
            <strong>{products.length}</strong> produits
          </span>

          <button
            onClick={loadData}
            className="inline-flex items-center space-x-1 hover:text-blue-600 font-semibold transition"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Actualiser la liste</span>
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Photo</th>
                <th className="py-3 px-4">Produit & Réf</th>
                <th className="py-3 px-4">Catégorie / Marque</th>
                <th className="py-3 px-4">Prix FCFA</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedProducts.map((p) => {
                const primaryImage =
                  p.images?.find((img: any) => img.isPrimary) || p.images?.[0];
                const imgCount = p.images?.length || 0;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition">
                    {/* Thumbnail & Image Count */}
                    <td className="py-3 px-4">
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-slate-50 border border-slate-200 flex-shrink-0 flex items-center justify-center">
                        <ProductImage
                          src={primaryImage?.url}
                          alt={p.name}
                          className="h-full w-full object-contain p-1"
                        />
                        {imgCount > 1 && (
                          <span className="absolute bottom-0 right-0 bg-slate-900/80 text-white text-[9px] font-bold px-1 rounded-tl">
                            {imgCount}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Product Name & SKU */}
                    <td className="py-3 px-4">
                      <div className="max-w-xs">
                        <p className="font-bold text-slate-900 line-clamp-1 hover:text-blue-600 transition">
                          {p.name}
                        </p>
                        <div className="flex items-center space-x-2 mt-0.5 text-[10px] text-slate-500 font-mono">
                          <span>{p.sku}</span>
                          {p.storage && <span>• {p.storage}</span>}
                          {p.condition && <span>• {p.condition}</span>}
                        </div>
                      </div>
                    </td>

                    {/* Category & Brand */}
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-800">{p.category?.name}</p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {p.brand?.name}
                      </p>
                    </td>

                    {/* Price & Promo */}
                    <td className="py-3 px-4">
                      <p className="font-black text-slate-900">
                        {formatFCFA(p.promoPrice && p.promoPrice > 0 ? p.promoPrice : p.price)}
                      </p>
                      {p.promoPrice && p.promoPrice > 0 && p.promoPrice < p.price && (
                        <div className="flex items-center space-x-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400 line-through">
                            {formatFCFA(p.price)}
                          </span>
                          <span className="text-[9px] font-bold text-orange-600 bg-orange-50 px-1 rounded">
                            PROMO
                          </span>
                        </div>
                      )}
                    </td>

                    {/* Stock status indicator */}
                    <td className="py-3 px-4">
                      {p.stock <= 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                          Rupture (0)
                        </span>
                      ) : p.stock <= 3 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          Faible ({p.stock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {p.stock} unités
                        </span>
                      )}
                    </td>

                    {/* Active Toggle */}
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleActive(p)}
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold transition ${
                          p.isActive !== false
                            ? "bg-blue-50 text-blue-700 hover:bg-blue-100"
                            : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                        }`}
                        title="Cliquer pour activer/désactiver le produit"
                      >
                        {p.isActive !== false ? "En ligne" : "Masqué"}
                      </button>
                    </td>

                    {/* Row Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <Link
                          href={`/produit/${p.slug}`}
                          target="_blank"
                          className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-blue-600 transition"
                          title="Voir la page client"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>

                        <button
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 transition"
                          title="Modifier les informations et les photos"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="p-1.5 rounded-xl border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-300 transition"
                          title="Supprimer définitivement"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-100 text-xs">
            <span className="text-slate-500">
              Page <strong>{currentPage}</strong> sur <strong>{totalPages}</strong>
            </span>

            <div className="flex items-center space-x-2">
              <button
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE & EDIT PRODUCT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center space-x-2">
                  <Smartphone className="h-5 w-5 text-blue-600" />
                  <span>
                    {editingProduct ? `Modifier : ${editingProduct.name}` : "Ajouter un Nouveau Produit"}
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Remplissez les détails et gérez les photos de la référence
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Tabs Navigation */}
            <div className="flex items-center space-x-2 px-6 pt-3 border-b border-slate-100 bg-white text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab("general")}
                className={`pb-3 px-3 border-b-2 transition ${
                  activeTab === "general"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Informations & Prix
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("specs")}
                className={`pb-3 px-3 border-b-2 transition ${
                  activeTab === "specs"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Caractéristiques Techniques
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("images")}
                className={`pb-3 px-3 border-b-2 transition flex items-center space-x-1.5 ${
                  activeTab === "images"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Galerie Photos ({images.length})</span>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-6">
              {formError && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* TAB 1: GENERAL INFO */}
              {activeTab === "general" && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-1">
                        Nom complet du produit *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex : Apple iPhone 15 Pro Max 256 Go Titane Naturel"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Catégorie *
                      </label>
                      <select
                        required
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Marque *
                      </label>
                      <select
                        required
                        value={brandId}
                        onChange={(e) => setBrandId(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-medium"
                      >
                        {brands.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Prix normal (FCFA) *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Ex: 850000"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Prix promotionnel (FCFA, optionnel)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={promoPrice}
                        onChange={(e) => setPromoPrice(e.target.value)}
                        placeholder="Ex: 790000"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-orange-600"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Stock en boutique *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Référence SKU (laisser vide pour auto-générer)
                      </label>
                      <input
                        type="text"
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        placeholder="Ex: IPH15PM-256-NAT"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-mono"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-1">
                        Description courte
                      </label>
                      <input
                        type="text"
                        value={shortDesc}
                        onChange={(e) => setShortDesc(e.target.value)}
                        placeholder="Ex : Smartphone haut de gamme avec puce A17 Pro et téléobjectif 5x."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-1">
                        Description détaillée & Caractéristiques
                      </label>
                      <textarea
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Description complète, caractéristiques constructeur, contenu de la boîte..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs leading-relaxed"
                      />
                    </div>
                  </div>

                  {/* Highlights checkboxes */}
                  <div className="pt-2 flex flex-wrap gap-4 border-t border-slate-100">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isPromo}
                        onChange={(e) => setIsPromo(e.target.checked)}
                        className="rounded text-orange-600 focus:ring-orange-500"
                      />
                      <span className="font-bold text-slate-700">En promotion</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-bold text-slate-700">Populaire / Mis en avant</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isNew}
                        onChange={(e) => setIsNew(e.target.checked)}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-bold text-slate-700">Nouveauté</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="font-bold text-emerald-700">Publié en ligne</span>
                    </label>
                  </div>
                </div>
              )}

              {/* TAB 2: TECH SPECS */}
              {activeTab === "specs" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      État du matériel
                    </label>
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-semibold"
                    >
                      <option value="Neuf scellé">Neuf scellé (boîte fermée)</option>
                      <option value="Neuf boîte ouverte">Neuf en boîte ouverte</option>
                      <option value="Bon état">En bon état</option>
                      <option value="Neuf">Neuf (ancienne fiche)</option>
                      <option value="Reconditionné">Reconditionné</option>
                      <option value="Occasion">Occasion</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Garantie applicable à ce produit
                    </label>
                    <input
                      type="text"
                      value={warranty}
                      onChange={(e) => setWarranty(e.target.value)}
                      placeholder="Ex: 3 mois, 6 mois, garantie constructeur…"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Capacité de stockage
                    </label>
                    <input
                      type="text"
                      value={storage}
                      onChange={(e) => setStorage(e.target.value)}
                      placeholder="Ex: 128 Go, 256 Go, 512 Go, 1 To"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Mémoire RAM
                    </label>
                    <input
                      type="text"
                      value={ram}
                      onChange={(e) => setRam(e.target.value)}
                      placeholder="Ex: 6 Go, 8 Go, 12 Go"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Couleur du produit
                    </label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="Ex: Titane Naturel, Bleu Nuit, Noir Spatial"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Numéro de modèle constructeur
                    </label>
                    <input
                      type="text"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      placeholder="Ex: A3106, SM-S928B/DS"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: ADVANCED IMAGE GALLERY */}
              {activeTab === "images" && (
                <div className="space-y-6 text-xs">
                  {/* Upload & Add Bar */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                    <p className="font-bold text-slate-800">
                      Ajouter une photo au produit
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Local or Cloudinary File Upload */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Téléverser un fichier image (JPG, PNG, WebP max 5Mo)
                        </label>
                        <label className="flex items-center justify-center space-x-2 border-2 border-dashed border-blue-400/60 bg-white p-3 rounded-xl cursor-pointer hover:bg-blue-50/50 transition">
                          <Upload className="h-4 w-4 text-blue-600" />
                          <span className="font-bold text-blue-700 text-xs">
                            {uploadingImage ? "Téléversement..." : "Parcourir vos fichiers..."}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            disabled={uploadingImage}
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {/* URL input */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          Ou renseigner une URL d'image directe
                        </label>
                        <div className="flex space-x-2">
                          <input
                            type="url"
                            value={newImageUrl}
                            onChange={(e) => setNewImageUrl(e.target.value)}
                            placeholder="https://..."
                            className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={handleAddImageUrl}
                            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm"
                          >
                            Ajouter
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Images List */}
                  <div>
                    <h3 className="font-bold text-slate-900 mb-3 flex items-center justify-between">
                      <span>Photos enregistrées pour ce produit ({images.length})</span>
                      <span className="text-[11px] font-normal text-slate-400">
                        Glissez ou utilisez les flèches pour modifier l'ordre
                      </span>
                    </h3>

                    {images.length === 0 ? (
                      <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                        <ImageIcon className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                        <p className="text-xs font-semibold text-slate-500">
                          Aucune photo ajoutée pour ce produit pour le moment.
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Ajoutez une image via le formulaire ci-dessus pour la rendre visible aux clients.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {images.map((img, idx) => (
                          <div
                            key={img.id || idx}
                            className={`relative rounded-2xl overflow-hidden bg-white p-2 border shadow-sm transition ${
                              img.isPrimary
                                ? "border-blue-600 ring-2 ring-blue-600/30 shadow-md"
                                : "border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            {/* Primary Badge */}
                            {img.isPrimary && (
                              <span className="absolute top-3 left-3 z-10 inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-blue-600 text-white shadow">
                                <Star className="h-2.5 w-2.5 fill-current" />
                                <span>Principale</span>
                              </span>
                            )}

                            {/* Thumbnail view */}
                            <div className="aspect-square w-full rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center p-2 mb-2">
                              <ProductImage
                                src={img.url}
                                alt={`Image ${idx + 1}`}
                                className="h-full w-full object-contain"
                              />
                            </div>

                            {/* Image Controls toolbar */}
                            <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-slate-600">
                              <div className="flex items-center space-x-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveImage(idx, "up")}
                                  className="p-1 rounded-lg hover:bg-slate-100 disabled:opacity-30"
                                  title="Déplacer vers la gauche / avant"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === images.length - 1}
                                  onClick={() => handleMoveImage(idx, "down")}
                                  className="p-1 rounded-lg hover:bg-slate-100 disabled:opacity-30"
                                  title="Déplacer vers la droite / après"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                              </div>

                              <div className="flex items-center space-x-1">
                                {!img.isPrimary && (
                                  <button
                                    type="button"
                                    onClick={() => handleSetPrimary(idx)}
                                    className="p-1 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-amber-50"
                                    title="Définir comme photo principale"
                                  >
                                    <Star className="h-3.5 w-3.5" />
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleDeleteImage(idx)}
                                  className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                  title="Supprimer cette photo"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between bg-white">
                <span className="text-[11px] text-slate-400">
                  {images.length} photo(s) configurée(s) pour cet article
                </span>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold"
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    disabled={formLoading}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                  >
                    {formLoading ? "Enregistrement..." : "Enregistrer le Produit"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV IMPORT MODAL */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                <Upload className="h-5 w-5 text-blue-600" />
                <span>Importer un Catalogue CSV</span>
              </h2>
              <button
                onClick={() => setImportModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Collez le contenu de votre fichier CSV ci-dessous ou sélectionnez un fichier. Les colonnes obligatoires sont <strong>Nom</strong> et <strong>Prix</strong>.
            </p>

            {importResult && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1">
                <p className="font-bold">
                  ✅ {importResult.importedCount} produit(s) importé(s) avec succès !
                </p>
                {importResult.errors && importResult.errors.length > 0 && (
                  <p className="text-[11px] text-amber-700">
                    {importResult.errors.length} avertissement(s).
                  </p>
                )}
              </div>
            )}

            <form onSubmit={handleImportCsv} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contenu CSV brut
                </label>
                <textarea
                  rows={8}
                  required
                  value={csvContent}
                  onChange={(e) => setCsvContent(e.target.value)}
                  placeholder={`Nom;Prix;Catégorie;Marque;Stock;SKU\nSamsung Galaxy A55;245000;Smartphones;Samsung;10;SM-A55-NEW\nApple iPhone 15;580000;Smartphones;Apple;5;IPH15-NEW`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setImportModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  disabled={importing || !csvContent.trim()}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                >
                  {importing ? "Importation en cours..." : "Lancer l'Importation"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
