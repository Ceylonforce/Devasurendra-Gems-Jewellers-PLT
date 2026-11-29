"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  X,
  Gem,
  AlertTriangle,
  Check,
  Loader2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  RotateCcw,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  category: string;
  gem: string;
  metal: string;
  price: number;
  oldPrice: number | null;
  image: string;
  second: string | null;
  description: string;
  createdAt: string;
};

const DEFAULT_HOME_IDS = ["637", "1046", "639", "623", "645", "1051", "672", "1050"];

export default function HomeCollectionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [homeIds, setHomeIds] = useState<string[]>(DEFAULT_HOME_IDS);
  const [savedHomeIds, setSavedHomeIds] = useState<string[]>(DEFAULT_HOME_IDS);
  const [homeSearch, setHomeSearch] = useState("");
  const [savingHome, setSavingHome] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const [productsRes, homeRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/home-collection"),
        ]);

        if (productsRes.ok) {
          const data = await productsRes.json();
          if (Array.isArray(data)) setProducts(data);
        } else {
          showToast("Failed to load products", "error");
        }

        if (homeRes.ok) {
          const homeData = await homeRes.json();
          if (Array.isArray(homeData?.productIds)) {
            const ids = homeData.productIds.map(String);
            setHomeIds(ids);
            setSavedHomeIds(ids);
          }
        }
      } catch {
        showToast("Failed to load Home Collection", "error");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [showToast]);

  const productsById = useMemo(
    () => new Map(products.map((p) => [String(p.id), p])),
    [products]
  );

  const homeProducts = useMemo(
    () =>
      homeIds
        .map((id) => productsById.get(id))
        .filter((p): p is Product => Boolean(p)),
    [homeIds, productsById]
  );

  const homeSearchResults = useMemo(() => {
    const q = homeSearch.trim().toLowerCase();
    const selectedSet = new Set(homeIds);
    return products
      .filter((p) => !selectedSet.has(String(p.id)))
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.gem.toLowerCase().includes(q) ||
          String(p.id).toLowerCase().includes(q)
        );
      })
      .slice(0, 12);
  }, [products, homeIds, homeSearch]);

  const homeDirty = useMemo(
    () => JSON.stringify(homeIds) !== JSON.stringify(savedHomeIds),
    [homeIds, savedHomeIds]
  );

  const moveHomeItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= homeIds.length) return;
    setHomeIds((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeHomeItem = (id: string) => {
    setHomeIds((prev) => prev.filter((item) => item !== id));
  };

  const addHomeItem = (id: string) => {
    const strId = String(id);
    setHomeIds((prev) => (prev.includes(strId) ? prev : [...prev, strId]));
  };

  const handleSaveHomeCollection = async () => {
    setSavingHome(true);
    try {
      const res = await fetch("/api/home-collection", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds: homeIds }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data?.productIds)) {
        const ids = data.productIds.map(String);
        setHomeIds(ids);
        setSavedHomeIds(ids);
        showToast("Home Collection updated!");
      } else {
        showToast(data?.error || "Failed to save Home Collection", "error");
      }
    } catch {
      showToast("Failed to save Home Collection", "error");
    } finally {
      setSavingHome(false);
    }
  };

  return (
    <div className="p-6 md:p-8 lg:p-10 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-[#0a0a0a]" />
            <h1 className="text-2xl font-medium tracking-tight text-[#0a0a0a]">
              Home Collection
            </h1>
          </div>
          <p className="text-sm text-[#737373] mt-1">
            Choose and order the signature pieces featured in &ldquo;The Collection — Gems With A Story&rdquo; on the homepage.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setHomeIds(DEFAULT_HOME_IDS)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-xs font-medium text-[#737373] hover:text-[#0a0a0a] hover:border-[#0a0a0a] transition-colors"
          >
            <RotateCcw size={14} />
            Reset Default
          </button>
          <button
            onClick={handleSaveHomeCollection}
            disabled={!homeDirty || savingHome}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0a0a0a] px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-[#1a1a1a] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {savingHome ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
            {savingHome ? "Saving…" : "Save Home Collection"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-[#737373]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Selected Home Collection Pieces */}
          <div className="rounded-xl border border-[#e5e5e5] bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-medium uppercase tracking-widest text-[#737373]">
                Featured on Homepage ({homeProducts.length})
              </h2>
              {homeDirty && (
                <span className="text-[11px] font-medium text-amber-600">Unsaved changes</span>
              )}
            </div>

            {homeProducts.length === 0 ? (
              <div className="text-center py-12 rounded-lg border border-dashed border-[#e5e5e5]">
                <Gem className="w-8 h-8 mx-auto mb-2 text-[#d4d4d4]" />
                <p className="text-sm text-[#737373]">No pieces selected</p>
                <p className="text-xs text-[#a3a3a3] mt-1">Add pieces from the catalog on the right.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
                {homeProducts.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-center text-xs font-medium text-[#737373]">
                        #{idx + 1}
                      </span>
                      <div className="relative w-11 h-11 rounded-md overflow-hidden bg-[#f1eee9] flex-shrink-0">
                        <Image src={p.image} alt={p.name} fill className="object-cover" sizes="44px" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0a0a0a] truncate">{p.name}</p>
                        <p className="text-xs text-[#737373] truncate">
                          {p.category} · {p.gem}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => moveHomeItem(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-md text-[#737373] hover:text-[#0a0a0a] hover:bg-white disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => moveHomeItem(idx, 1)}
                        disabled={idx === homeProducts.length - 1}
                        className="p-1.5 rounded-md text-[#737373] hover:text-[#0a0a0a] hover:bg-white disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        onClick={() => removeHomeItem(String(p.id))}
                        className="p-1.5 rounded-md text-[#737373] hover:text-red-600 hover:bg-red-50"
                        title="Remove from Home Collection"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Search & Add Catalog Picker */}
          <div className="rounded-xl border border-[#e5e5e5] bg-white p-5">
            <h2 className="text-xs font-medium uppercase tracking-widest text-[#737373] mb-4">
              Add Piece to Home Collection
            </h2>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#a3a3a3]" />
              <input
                type="text"
                value={homeSearch}
                onChange={(e) => setHomeSearch(e.target.value)}
                placeholder="Search catalog by name, category, gem, or ID…"
                className="w-full rounded-lg border border-[#e5e5e5] bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#0a0a0a] focus:ring-1 focus:ring-[#0a0a0a] transition-all"
              />
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {homeSearchResults.length === 0 ? (
                <p className="text-sm text-[#737373] text-center py-8">
                  No matching products found.
                </p>
              ) : (
                homeSearchResults.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#f0f0f0] p-2.5 hover:bg-[#fafafa] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-11 h-11 rounded-md overflow-hidden bg-[#f1eee9] flex-shrink-0">
                        <Image src={p.image} alt={p.name} fill className="object-cover" sizes="44px" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0a0a0a] truncate">{p.name}</p>
                        <p className="text-xs text-[#737373] truncate">
                          {p.category} · {p.gem}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => addHomeItem(String(p.id))}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#e5e5e5] bg-white px-3 py-1.5 text-xs font-medium text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-white hover:border-[#0a0a0a] transition-colors flex-shrink-0"
                    >
                      <Plus size={13} />
                      Add
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[70] flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg animate-reveal-up ${
            toast.type === "success" ? "bg-[#0a0a0a]" : "bg-red-600"
          }`}
        >
          {toast.type === "success" ? <Check size={16} /> : <AlertTriangle size={16} />}
          {toast.message}
        </div>
      )}
    </div>
  );
}
