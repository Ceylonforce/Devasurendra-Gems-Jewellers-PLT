"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus, Search, Pencil, Trash2, X, Upload, ImagePlus,
  Package, Gem, DollarSign, Tag, ChevronDown, AlertTriangle,
  Check, Loader2, ChevronLeft, ChevronRight, Camera, ArrowRight,
} from "lucide-react";

/* ─────────────── Types ─────────────── */
type Product = {
  id: string; name: string; category: string; gem: string; metal: string;
  price: number; oldPrice: number | null; image: string; second: string | null;
  description: string; createdAt: string;
};

type FormData = {
  name: string; category: string; gem: string; metal: string;
  price: string; oldPrice: string; image: string; second: string; description: string;
};

const emptyForm: FormData = { name: "", category: "Rings", gem: "Sapphire", metal: "18k Gold", price: "", oldPrice: "", image: "", second: "", description: "" };

const categories = ["Rings", "Necklaces", "Earrings", "Bracelets", "Loose Gemstones", "Bridal Sets"];
const gems = [
  "Blue Sapphire",
  "Yellow Sapphire",
  "Pink Sapphire",
  "White Sapphire",
  "Teal Sapphire",
  "Green Sapphire",
  "Padparadscha / Orange Sapphire",
  "Purple Sapphire",
  "Multi-Color Sapphire",
  "Star Sapphire",
  "Sapphire",
  "Ruby",
  "Emerald",
  "Diamond",
  "Moonstone",
  "Topaz",
  "Amethyst",
  "Garnet",
  "Alexandrite",
];
const metals = ["18k Gold", "22k Gold", "24k Gold", "Rose Gold", "White Gold", "Platinum", "Silver", "Natural"];
const PAGE_SIZE = 15;

/* ─────────────── Component ─────────────── */
export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [updatesCount, setUpdatesCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingSecond, setUploadingSecond] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Table pagination
  const [page, setPage] = useState(1);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  /* ─── Fetch products ─── */
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(data);
    } catch {
      showToast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchProducts();
    fetch("/api/updates")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.updates)) {
          setUpdatesCount(data.updates.length);
        }
      })
      .catch(() => {});
  }, [fetchProducts]);

  /* ─── Filtered products ─── */
  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase()) ||
        p.gem.toLowerCase().includes(search.toLowerCase());
      const matchCat = filterCat === "All" || p.category === filterCat;
      return matchSearch && matchCat;
    });
  }, [products, search, filterCat]);

  useEffect(() => {
    setPage(1);
  }, [search, filterCat]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  /* ─── Stats ─── */
  const totalValue = products.reduce((sum, p) => sum + p.price, 0);
  const categoryCount = new Set(products.map((p) => p.category)).size;

  /* ─── Upload handler ─── */
  const handleUpload = async (file: File, target: "image" | "second") => {
    const setter = target === "image" ? setUploadingMain : setUploadingSecond;
    setter(true);

    try {
      const fd = new window.FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((prev) => ({ ...prev, [target]: data.url }));
      } else {
        showToast("Upload failed", "error");
      }
    } catch {
      showToast("Upload failed", "error");
    } finally {
      setter(false);
    }
  };

  /* ─── Save (create/update) ─── */
  const handleSave = async () => {
    if (!form.name || !form.price || !form.image) {
      showToast("Name, price, and primary image are required", "error");
      return;
    }

    setSaving(true);
    try {
      const body = {
        name: form.name,
        category: form.category,
        gem: form.gem,
        metal: form.metal,
        price: Number(form.price),
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        image: form.image,
        second: form.second || null,
        description: form.description,
      };

      const url = editing ? `/api/products/${editing.id}` : "/api/products";
      const method = editing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        showToast(editing ? "Product updated!" : "Product added!");
        setModalOpen(false);
        setEditing(null);
        setForm(emptyForm);
        fetchProducts();
      } else {
        showToast("Failed to save product", "error");
      }
    } catch {
      showToast("Failed to save product", "error");
    } finally {
      setSaving(false);
    }
  };

  /* ─── Delete ─── */
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Product deleted");
        setDeleteTarget(null);
        fetchProducts();
      } else {
        showToast("Failed to delete", "error");
      }
    } catch {
      showToast("Failed to delete", "error");
    } finally {
      setDeleting(false);
    }
  };

  /* ─── Open edit modal ─── */
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      gem: p.gem,
      metal: p.metal,
      price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : "",
      image: p.image,
      second: p.second || "",
      description: p.description,
    });
    setModalOpen(true);
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  /* ─────────────── Render ─────────────── */
  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">Dashboard</h1>
          <p className="text-sm text-[#737373] mt-1">Manage your jewelry collection</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/updates"
            className="inline-flex items-center gap-2 rounded-lg border border-[#0a0a0a] bg-white px-4 py-2.5 text-sm font-medium text-[#0a0a0a] transition-all hover:bg-[#fafafa]"
          >
            <Camera size={16} />
            Manage Updates
          </Link>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0a0a0a] px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-[#1a1a1a] hover:scale-[1.02]"
          >
            <Plus size={16} />
            Add New Piece
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl border border-[#e5e5e5] bg-white p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-[#f5f5f5] flex items-center justify-center">
              <Package size={16} className="text-[#737373]" />
            </div>
            <p className="text-xs uppercase tracking-widest text-[#737373]">Total Pieces</p>
          </div>
          <p className="text-3xl font-medium text-[#0a0a0a]">{products.length}</p>
        </div>
        <div className="rounded-xl border border-[#e5e5e5] bg-white p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-[#f5f5f5] flex items-center justify-center">
              <Tag size={16} className="text-[#737373]" />
            </div>
            <p className="text-xs uppercase tracking-widest text-[#737373]">Categories</p>
          </div>
          <p className="text-3xl font-medium text-[#0a0a0a]">{categoryCount}</p>
        </div>
        <div className="rounded-xl border border-[#e5e5e5] bg-white p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-[#f5f5f5] flex items-center justify-center">
              <DollarSign size={16} className="text-[#737373]" />
            </div>
            <p className="text-xs uppercase tracking-widest text-[#737373]">Total Value</p>
          </div>
          <p className="text-3xl font-medium text-[#0a0a0a]">
            Rs. {totalValue.toLocaleString("en-IN")}
          </p>
        </div>
        <Link
          href="/admin/updates"
          className="group rounded-xl border border-[#e5e5e5] bg-white p-5 transition-all hover:border-[#0a0a0a]"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#f5f5f5] flex items-center justify-center group-hover:bg-[#0a0a0a] group-hover:text-white transition-colors">
                <Camera size={16} className="text-[#737373] group-hover:text-white transition-colors" />
              </div>
              <p className="text-xs uppercase tracking-widest text-[#737373]">Updates</p>
            </div>
            <ArrowRight size={15} className="text-[#a3a3a3] group-hover:text-[#0a0a0a] group-hover:translate-x-0.5 transition-all" />
          </div>
          <p className="text-3xl font-medium text-[#0a0a0a]">{updatesCount}</p>
          <p className="text-xs text-[#737373] mt-1">Add &amp; curate /updates moments</p>
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, category, or gemstone…"
            className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] transition-all"
          />
        </div>
        <div className="relative">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="appearance-none rounded-lg border border-[#e5e5e5] bg-white py-2.5 pl-4 pr-9 text-sm outline-none focus:border-[#0a0a0a] cursor-pointer"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3] pointer-events-none" />
        </div>
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-[#737373]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 rounded-xl border border-dashed border-[#e5e5e5]">
          <Gem className="w-10 h-10 mx-auto mb-3 text-[#d4d4d4]" />
          <p className="text-sm text-[#737373]">No pieces found</p>
          <button onClick={openAdd} className="mt-3 text-sm font-medium text-[#0a0a0a] underline underline-offset-4">
            Add your first piece
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-[#e5e5e5] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#e5e5e5] bg-[#fafafa]">
                  <th className="text-left px-5 py-3 text-xs font-medium uppercase tracking-widest text-[#737373]">Product</th>
                  <th className="text-left px-5 py-3 text-xs font-medium uppercase tracking-widest text-[#737373] hidden md:table-cell">Category</th>
                  <th className="text-left px-5 py-3 text-xs font-medium uppercase tracking-widest text-[#737373] hidden lg:table-cell">Gem</th>
                  <th className="text-left px-5 py-3 text-xs font-medium uppercase tracking-widest text-[#737373] hidden lg:table-cell">Metal</th>
                  <th className="text-right px-5 py-3 text-xs font-medium uppercase tracking-widest text-[#737373]">Price</th>
                  <th className="text-right px-5 py-3 text-xs font-medium uppercase tracking-widest text-[#737373]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((p) => (
                  <tr key={p.id} className="border-b border-[#f5f5f5] last:border-0 hover:bg-[#fafafa] transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#f1eee9] flex-shrink-0">
                          <Image src={p.image} alt={p.name} fill className="object-cover" sizes="48px" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#0a0a0a] truncate">{p.name}</p>
                          <p className="text-xs text-[#a3a3a3] md:hidden">{p.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <span className="inline-flex items-center rounded-full border border-[#e5e5e5] px-2.5 py-0.5 text-xs text-[#737373]">
                        {p.category}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#737373] hidden lg:table-cell">{p.gem}</td>
                    <td className="px-5 py-3 text-[#737373] hidden lg:table-cell">{p.metal}</td>
                    <td className="px-5 py-3 text-right">
                      <p className="font-medium text-[#0a0a0a]">Rs. {p.price.toLocaleString("en-IN")}</p>
                      {p.oldPrice && (
                        <p className="text-xs text-[#a3a3a3] line-through">Rs. {p.oldPrice.toLocaleString("en-IN")}</p>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-2 rounded-lg text-[#737373] hover:text-[#0a0a0a] hover:bg-[#f5f5f5] transition-colors"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="p-2 rounded-lg text-[#737373] hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-3 border-t border-[#f5f5f5] text-xs text-[#737373]">
            <span>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} pieces
              {filtered.length !== products.length ? ` (${products.length} total)` : ""}
            </span>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e5e5e5] px-2.5 py-1.5 text-xs text-[#0a0a0a] hover:bg-[#fafafa] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} /> Prev
                </button>
                <span className="px-2 text-[#737373]">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#e5e5e5] px-2.5 py-1.5 text-xs text-[#0a0a0a] hover:bg-[#fafafa] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Add/Edit Modal ─── */}
      {modalOpen && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto" onClick={() => setModalOpen(false)}>
          <div
            className="relative w-full max-w-2xl rounded-2xl bg-white shadow-2xl my-2 sm:my-8 animate-reveal-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4 border-b border-[#e5e5e5]">
              <h3 className="text-base sm:text-lg font-medium text-[#0a0a0a]">
                {editing ? "Edit Piece" : "Add New Piece"}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#f5f5f5] transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-4 sm:space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Royal Ceylon Blue Sapphire Ring"
                  className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 px-3.5 text-sm outline-none focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] transition-all"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="A brief story about this piece…"
                  rows={3}
                  className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 px-3.5 text-sm outline-none focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] transition-all resize-none"
                />
              </div>

              {/* Category / Gem / Metal Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 px-3 text-sm outline-none focus:border-[#0a0a0a] cursor-pointer"
                  >
                    {categories.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Gemstone *</label>
                  <select
                    value={form.gem}
                    onChange={(e) => setForm({ ...form, gem: e.target.value })}
                    className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 px-3 text-sm outline-none focus:border-[#0a0a0a] cursor-pointer"
                  >
                    {gems.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Metal</label>
                  <select
                    value={form.metal}
                    onChange={(e) => setForm({ ...form, metal: e.target.value })}
                    className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 px-3 text-sm outline-none focus:border-[#0a0a0a] cursor-pointer"
                  >
                    {metals.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
              </div>

              {/* Price Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Price (Rs.) *</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="128000"
                    className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 px-3.5 text-sm outline-none focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Old Price (Rs.)</label>
                  <input
                    type="number"
                    value={form.oldPrice}
                    onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                    placeholder="Optional — shows strikethrough"
                    className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 px-3.5 text-sm outline-none focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] transition-all"
                  />
                </div>
              </div>

              {/* Image Uploads */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Primary Image */}
                <div>
                  <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Primary Image *</label>
                  {form.image ? (
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-[#f1eee9] border border-[#e5e5e5]">
                      <Image src={form.image} alt="Preview" fill className="object-cover" sizes="300px" />
                      <button
                        onClick={() => setForm({ ...form, image: "" })}
                        className="absolute top-2 right-2 p-1 rounded-full bg-white/90 text-black hover:bg-white shadow"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-[#e5e5e5] bg-[#fafafa] cursor-pointer hover:border-[#0a0a0a] transition-colors">
                      {uploadingMain ? (
                        <Loader2 className="w-6 h-6 animate-spin text-[#737373]" />
                      ) : (
                        <>
                          <ImagePlus className="w-8 h-8 text-[#d4d4d4] mb-2" />
                          <span className="text-xs text-[#a3a3a3]">Click to upload</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUpload(file, "image");
                        }}
                      />
                    </label>
                  )}
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="Or paste image URL"
                    className="mt-2 w-full rounded-lg border border-[#e5e5e5] bg-white py-2 px-3 text-xs outline-none focus:border-[#0a0a0a] transition-all"
                  />
                </div>

                {/* Second Image */}
                <div>
                  <label className="block text-xs font-medium uppercase tracking-widest text-[#737373] mb-1.5">Second Image</label>
                  {form.second ? (
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-[#f1eee9] border border-[#e5e5e5]">
                      <Image src={form.second} alt="Preview" fill className="object-cover" sizes="300px" />
                      <button
                        onClick={() => setForm({ ...form, second: "" })}
                        className="absolute top-2 right-2 p-1 rounded-full bg-white/90 text-black hover:bg-white shadow"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-[#e5e5e5] bg-[#fafafa] cursor-pointer hover:border-[#0a0a0a] transition-colors">
                      {uploadingSecond ? (
                        <Loader2 className="w-6 h-6 animate-spin text-[#737373]" />
                      ) : (
                        <>
                          <ImagePlus className="w-8 h-8 text-[#d4d4d4] mb-2" />
                          <span className="text-xs text-[#a3a3a3]">Click to upload</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUpload(file, "second");
                        }}
                      />
                    </label>
                  )}
                  <input
                    type="text"
                    value={form.second}
                    onChange={(e) => setForm({ ...form, second: e.target.value })}
                    placeholder="Or paste image URL"
                    className="mt-2 w-full rounded-lg border border-[#e5e5e5] bg-white py-2 px-3 text-xs outline-none focus:border-[#0a0a0a] transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2.5 sm:gap-3 px-4 py-3 sm:px-6 sm:py-4 border-t border-[#e5e5e5]">
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[#e5e5e5] px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm text-[#737373] hover:text-[#0a0a0a] hover:border-[#0a0a0a] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0a0a0a] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1a1a1a] disabled:opacity-50 transition-all"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                {editing ? "Update Piece" : "Add Piece"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation ─── */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setDeleteTarget(null)}>
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-reveal-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
                <AlertTriangle size={18} className="text-red-600" />
              </div>
              <div>
                <h4 className="font-medium text-[#0a0a0a]">Delete piece?</h4>
                <p className="text-xs text-[#737373]">This action cannot be undone</p>
              </div>
            </div>
            <p className="text-sm text-[#737373] mb-6">
              Are you sure you want to delete <strong className="text-[#0a0a0a]">{deleteTarget.name}</strong>? It will be removed from the store immediately.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg border border-[#e5e5e5] px-4 py-2 text-sm text-[#737373] hover:text-[#0a0a0a] transition-colors">
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-all"
              >
                {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Toast ─── */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-[70] flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg animate-reveal-up ${
          toast.type === "success" ? "bg-[#0a0a0a]" : "bg-red-600"
        }`}>
          {toast.type === "success" ? <Check size={16} /> : <AlertTriangle size={16} />}
          {toast.message}
        </div>
      )}
    </div>
  );
}
