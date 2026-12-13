"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  X,
  Heart,
  ShoppingBag,
  ArrowUpDown,
  ChevronDown,
  RotateCcw,
  Check,
  Minus,
  Plus,
  ArrowLeft,
  Sparkles,
  Filter,
} from "lucide-react";
import AnimatedThemeToggler from "@/components/ui/animated-theme-toggler";
import { FooterSection } from "@/components/sections/footer-section";
import { useCart } from "@/lib/cart-context";
import { RingSizeSelector, getDefaultRingSize } from "@/components/ring-size-selector";
import { MetalSelector } from "@/components/metal-selector";
import { isRingCategory } from "@/lib/ring-sizes";
import { buildMetalFilterOptions, matchesMetalFilter } from "@/lib/metal-filters";
import type { Product } from "@/lib/products";
import {
  buildGemstoneFilterGroups,
  getDisplayGemLabel,
  matchesGemstoneFilter,
} from "@/lib/gemstone-filters";
import { buildSingleProductWhatsAppUrl } from "@/lib/whatsapp";
import initialProductsData from "@/data/products.json";

const fallbackProducts: Product[] = initialProductsData as Product[];

function isPriorityBlueSapphireOrRuby(product: Product): boolean {
  const name = (product.name || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();
  const gem = (product.gem || "").toLowerCase();
  const isBlueSapphire =
    name.includes("blue sapphire") ||
    desc.includes("blue sapphire") ||
    (gem === "sapphire" && name.includes("blue"));
  const isRuby = gem === "ruby" || name.includes("ruby");
  return isBlueSapphire || isRuby;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [gem, setGem] = useState("All");
  const [metal, setMetal] = useState("All");
  const [sort, setSort] = useState("Featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Quick View & Wishlist
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [modalQuantity, setModalQuantity] = useState(1);
  const [modalMetal, setModalMetal] = useState("");
  const [modalRingSize, setModalRingSize] = useState("");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(12);

  const { addToCart, totalCount, toggleCart } = useCart();

  // Load products from API
  useEffect(() => {
    async function loadCatalog() {
      try {
        setLoading(true);
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setProducts(data);
          }
        }
      } catch (err) {
        console.error("Failed to load products from API, using fallback data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadCatalog();
  }, []);

  // Quick view setup
  useEffect(() => {
    if (activeProduct) {
      setModalMetal(activeProduct.metal || "18k Gold");
      setModalRingSize(isRingCategory(activeProduct.category) ? getDefaultRingSize() : "");
      setModalQuantity(1);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeProduct]);

  // Dynamic filter options extracted from actual product data
  const categories = useMemo(() => {
    const list = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ["All", ...list];
  }, [products]);

  const { sapphireOptions, otherGems } = useMemo(
    () => buildGemstoneFilterGroups(products),
    [products]
  );

  const metals = useMemo(() => buildMetalFilterOptions(products), [products]);

  // Combined Multi-Filter & Search & Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Search matching name, category, description, gem, metal
      if (search.trim()) {
        const query = search.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesCategory = p.category?.toLowerCase().includes(query);
        const matchesGem =
          p.gem?.toLowerCase().includes(query) ||
          getDisplayGemLabel(p).toLowerCase().includes(query);
        const matchesMetal = p.metal?.toLowerCase().includes(query);
        const matchesDesc = p.description?.toLowerCase().includes(query);
        if (!matchesName && !matchesCategory && !matchesGem && !matchesMetal && !matchesDesc) {
          return false;
        }
      }

      // Category filter
      if (category !== "All" && p.category !== category) return false;

      // Gemstone filter
      if (!matchesGemstoneFilter(p, gem)) return false;

      // Metal filter
      if (!matchesMetalFilter(p.metal, metal, "")) return false;

      return true;
    }).sort((a, b) => {
      if (sort === "Name: A-Z") return a.name.localeCompare(b.name);
      if (sort === "Name: Z-A") return b.name.localeCompare(a.name);
      if (sort === "Newest") {
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      }
      // "Featured": prioritize Blue Sapphire and Ruby pieces at the top
      const aPriority = isPriorityBlueSapphireOrRuby(a) ? 0 : 1;
      const bPriority = isPriorityBlueSapphireOrRuby(b) ? 0 : 1;
      return aPriority - bPriority;
    });
  }, [products, search, category, gem, metal, sort]);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const clearAllFilters = () => {
    setSearch("");
    setCategory("All");
    setGem("All");
    setMetal("All");
    setSort("Featured");
  };

  const hasActiveFilters =
    search !== "" ||
    category !== "All" ||
    gem !== "All" ||
    metal !== "All" ||
    sort !== "Featured";

  const paginatedProducts = filteredProducts.slice(0, visibleCount);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Dedicated Products Page Navbar */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md transition-all">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 md:px-8">
          {/* Brand Logo & Back to Home */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/"
              aria-label="Back to Home"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1.5 sm:px-3 text-xs font-medium text-muted-foreground transition-all hover:border-foreground hover:text-foreground hover:bg-background"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Home</span>
            </Link>

            <Link href="/" aria-label="DGJ Home" className="flex h-8 sm:h-9 w-20 sm:w-28 items-center transition-opacity hover:opacity-80">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-N1Vl4bB8ckUFcUyFW9t68vL4fvcL40.png"
                alt="DGJ crown emblem"
                className="h-full w-full object-contain object-left"
              />
            </Link>
          </div>

          {/* Center Brand Title */}
          <div className="hidden md:flex flex-col items-center">
            <span className="font-anton text-sm uppercase tracking-widest text-foreground">
              The Collection
            </span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Devasurendra Gems &amp; Jewellers
            </span>
          </div>

          {/* Right Action Controls: Theme Toggler, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Dark/Light Theme Toggler */}
            <AnimatedThemeToggler />

            {/* Shopping Bag Button with Live Badge */}
            <button
              type="button"
              onClick={toggleCart}
              aria-label={`Shopping bag with ${totalCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-foreground/15 bg-background/80 text-foreground shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/30 hover:bg-background hover:shadow-md"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background animate-scale-in">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-8 pb-20 px-4 md:px-8 lg:px-16 max-w-7xl mx-auto w-full">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-6" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium">All Products</span>
        </nav>

        {/* Page Hero Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#a47735] font-semibold mb-2 flex items-center gap-2">
              <Sparkles size={14} /> Haute Joaillerie
            </p>
            <h1 className="font-anton text-4xl sm:text-5xl md:text-7xl uppercase tracking-tight text-foreground">
              All Collections
            </h1>
            <p className="mt-3 text-sm text-muted-foreground max-w-xl leading-relaxed">
              Discover timeless treasures crafted in certified gold, platinum, and hand-selected rare gemstones.
              Each piece carries a legacy of authenticity and master Sri Lankan lapidary artistry.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground text-sm">{filteredProducts.length}</span>
              <span>of {products.length} unique pieces</span>
            </div>
          </div>
        </div>

        {/* Search & Toolbar Bar */}
        <div className="my-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by gemstone, metal, style..."
              className="w-full rounded-full border border-border bg-card pl-10 pr-10 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-foreground transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Controls: Filter Drawer Toggle & Sort */}
          <div className="flex items-center gap-3">
            {/* Mobile Filter Toggle */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex md:hidden items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground hover:bg-accent"
            >
              <Filter size={14} /> Filters
              {hasActiveFilters && (
                <span className="h-2 w-2 rounded-full bg-[#a47735]" />
              )}
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <ArrowUpDown size={14} />
              <span>Sort:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-full border border-border bg-card px-3 py-2 text-xs text-foreground font-medium outline-none focus:ring-1 focus:ring-foreground"
              >
                <option>Featured</option>
                <option>Newest</option>
                <option>Name: A-Z</option>
                <option>Name: Z-A</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Horizontal Filter Pills */}
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                category === cat
                  ? "bg-foreground text-background shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:border-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Desktop Filter Bar (Gemstone, Metal, Sapphire Varieties) */}
        <div className="hidden md:flex flex-col gap-3 p-4 rounded-2xl border border-border bg-card/60 mb-8 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6">
              {/* Gemstone Filter */}
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Gemstone:</span>
                <select
                  value={gem}
                  onChange={(e) => setGem(e.target.value)}
                  className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none"
                >
                  <option value="All">All</option>
                  {sapphireOptions.length > 0 && (
                    <optgroup label="Sapphires">
                      {sapphireOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label} ({opt.count})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {otherGems.length > 0 && (
                    <optgroup label="Other Gemstones">
                      {otherGems.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              {/* Metal Filter */}
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground font-medium uppercase tracking-wider text-[10px]">Metal:</span>
                <select
                  value={metal}
                  onChange={(e) => setMetal(e.target.value)}
                  className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none"
                >
                  {metals.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Reset Filters */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium underline underline-offset-4"
              >
                <RotateCcw size={12} /> Clear all filters
              </button>
            )}
          </div>

          {sapphireOptions.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto border-t border-border/60 pt-3 scrollbar-none">
              <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-muted-foreground mr-1">
                Sapphire Varieties:
              </span>
              {sapphireOptions.map((opt) => {
                const selected = gem === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setGem(selected ? "All" : opt.value)}
                    aria-pressed={selected}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium whitespace-nowrap transition-all ${
                      selected
                        ? "border-foreground bg-foreground text-background shadow-xs"
                        : "border-border bg-background/70 text-muted-foreground hover:border-foreground/50 hover:text-foreground"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                      style={{ background: opt.swatch }}
                    />
                    <span>{opt.label}</span>
                    <span className={selected ? "opacity-75" : "opacity-55"}>
                      ({opt.count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-6 text-xs">
            <span className="text-muted-foreground text-[11px] uppercase tracking-wider">Active:</span>
            {category !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-foreground">
                Category: {category}
                <button type="button" onClick={() => setCategory("All")} className="hover:text-destructive">
                  <X size={12} />
                </button>
              </span>
            )}
            {gem !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-foreground">
                Gemstone: {gem}
                <button type="button" onClick={() => setGem("All")} className="hover:text-destructive">
                  <X size={12} />
                </button>
              </span>
            )}
            {metal !== "All" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-foreground">
                Metal: {metal}
                <button type="button" onClick={() => setMetal("All")} className="hover:text-destructive">
                  <X size={12} />
                </button>
              </span>
            )}
            {search && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-foreground">
                Query: &ldquo;{search}&rdquo;
                <button type="button" onClick={() => setSearch("")} className="hover:text-destructive">
                  <X size={12} />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs text-muted-foreground hover:text-foreground font-semibold px-2"
            >
              Reset
            </button>
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse space-y-4">
                <div className="aspect-[4/5] rounded-2xl bg-muted" />
                <div className="h-4 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/2 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Empty Search / Filter Results State */
          <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border rounded-2xl p-8">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-4">
              <Search size={28} />
            </div>
            <h3 className="font-anton text-2xl uppercase tracking-wider text-foreground">
              No matching creations found
            </h3>
            <p className="mt-2 text-xs text-muted-foreground max-w-sm leading-relaxed">
              We could not find any jewelry pieces matching your selected filters or search terms. Try adjusting your
              criteria.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-widest text-background transition-transform hover:scale-105"
            >
              <RotateCcw size={14} /> Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {paginatedProducts.map((product, index) => (
              <article
                key={product.id}
                className="group cursor-pointer flex flex-col"
                onClick={() => setActiveProduct(product)}
              >
                {/* Card Image Container with Hover Flip */}
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#f1eee9] dark:bg-[#161616]">
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                  {product.second && product.second !== product.image && (
                    <Image
                      src={product.second}
                      alt={`${product.name} alternate view`}
                      fill
                      className="object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-110 group-hover:opacity-100"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  )}

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    aria-label={`Save ${product.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    className="absolute right-2.5 top-2.5 sm:right-3 sm:top-3 rounded-full bg-white/90 dark:bg-black/80 p-1.5 sm:p-2 text-foreground shadow-sm transition-transform hover:scale-110 z-10"
                  >
                    <Heart size={15} fill={wishlist.includes(product.id) ? "currentColor" : "none"} />
                  </button>

                  {/* New Piece Badge */}
                  {index < 3 && (
                    <span className="absolute left-2.5 top-2.5 sm:left-3 sm:top-3 rounded-full bg-foreground px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10px] uppercase tracking-widest text-background font-semibold">
                      New
                    </span>
                  )}

                  {/* Mobile Tap-to-Add Button */}
                  <button
                    type="button"
                    aria-label={`Quick add ${product.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(product, 1, product.metal);
                    }}
                    className="md:hidden absolute left-2.5 bottom-2.5 rounded-full bg-white/90 dark:bg-black/80 p-2 text-foreground shadow-md active:scale-90 z-10"
                  >
                    <ShoppingBag size={14} />
                  </button>

                  {/* Desktop Quick Add To Cart on Hover */}
                  <div className="hidden md:block absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        addToCart(product, 1, product.metal);
                      }}
                      className="w-full flex items-center justify-center gap-2 rounded-xl bg-foreground/90 py-2.5 text-xs font-semibold uppercase tracking-wider text-background backdrop-blur-md transition-all hover:bg-foreground hover:scale-[1.02]"
                    >
                      <ShoppingBag size={14} /> Quick Add
                    </button>
                  </div>
                </div>

                {/* Product Metadata */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3 py-3 sm:py-4">
                  <div className="min-w-0">
                    <p className="mb-0.5 text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground truncate">
                      {product.category} {getDisplayGemLabel(product) ? `• ${getDisplayGemLabel(product)}` : ""}
                    </p>
                    <h3 className="text-xs sm:text-sm font-medium text-foreground truncate">{product.name}</h3>
                    <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">{product.metal}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Load More Pagination */}
        {visibleCount < filteredProducts.length && (
          <div className="mt-16 flex flex-col items-center justify-center text-center">
            <p className="text-xs text-muted-foreground mb-4">
              Showing {paginatedProducts.length} of {filteredProducts.length} creations
            </p>
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 12)}
              className="inline-flex items-center gap-2 rounded-full border border-foreground bg-transparent px-8 py-3 text-xs font-semibold uppercase tracking-widest text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              Load More Pieces <ChevronDown size={14} />
            </button>
          </div>
        )}
      </main>

      {/* Mobile Filter Drawer Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[150] flex justify-end md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <aside
            className="relative flex h-full w-full max-w-xs flex-col bg-card text-card-foreground shadow-2xl border-l border-border p-6 z-10 overflow-y-auto"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <h3 className="font-anton text-lg uppercase tracking-wide">Filters</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full p-1 text-muted-foreground hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            {/* Category Filter in Drawer */}
            <div className="py-4 border-b border-border">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Category</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                      category === c ? "bg-foreground text-background font-medium" : "border border-border text-foreground"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Gemstone Filter in Drawer */}
            <div className="py-4 border-b border-border space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Gemstone</p>
                <button
                  type="button"
                  onClick={() => setGem("All")}
                  className={`rounded-full px-3 py-1 text-xs transition-colors ${
                    gem === "All" ? "bg-foreground text-background font-medium" : "border border-border text-foreground"
                  }`}
                >
                  All
                </button>
              </div>

              {sapphireOptions.length > 0 && (
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                    Sapphires
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {sapphireOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setGem(opt.value)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors ${
                          gem === opt.value
                            ? "bg-foreground text-background font-medium"
                            : "border border-border text-foreground"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                          style={{ background: opt.swatch }}
                        />
                        <span>{opt.label}</span>
                        <span className="opacity-60 text-[10px]">({opt.count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {otherGems.length > 0 && (
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
                    Other Gemstones
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {otherGems.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGem(g)}
                        className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                          gem === g ? "bg-foreground text-background font-medium" : "border border-border text-foreground"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Metal Filter in Drawer */}
            <div className="py-4 border-b border-border">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Metal</p>
              <div className="flex flex-wrap gap-2">
                {metals.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMetal(m)}
                    className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                      metal === m ? "bg-foreground text-background font-medium" : "border border-border text-foreground"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-auto pt-6 space-y-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full rounded-full bg-foreground py-3 text-xs font-semibold uppercase tracking-widest text-background"
              >
                View {filteredProducts.length} Results
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="w-full rounded-full border border-border py-2.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  Reset All Filters
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Quick View Modal */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setActiveProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeProduct.name}
        >
          <div
            className="grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-card text-card-foreground border border-border md:grid-cols-2 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative min-h-[250px] sm:min-h-[340px] bg-[#f1eee9] dark:bg-[#161616] md:min-h-[560px]">
              <Image src={activeProduct.image} alt={activeProduct.name} fill className="object-cover" sizes="50vw" />
              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label="Close quick view"
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 text-foreground shadow-md backdrop-blur-md md:hidden hover:bg-background transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <div className="relative p-5 sm:p-7 md:p-10 flex flex-col justify-between">
              <div>
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  aria-label="Close quick view"
                  className="absolute right-5 top-5 hidden rounded-full border border-border p-2 text-muted-foreground hover:text-foreground md:block transition-colors"
                >
                  <X size={18} />
                </button>
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {activeProduct.category} {getDisplayGemLabel(activeProduct) ? `• ${getDisplayGemLabel(activeProduct)}` : ""}
                </p>
                <h3 className="max-w-xs text-2xl sm:text-3xl font-medium leading-tight text-foreground">{activeProduct.name}</h3>
                <p className="mt-6 text-sm leading-7 text-muted-foreground">{activeProduct.description}</p>

                <MetalSelector
                  defaultMetal={activeProduct.metal}
                  value={modalMetal}
                  onChange={setModalMetal}
                />

                {isRingCategory(activeProduct.category) && (
                  <RingSizeSelector value={modalRingSize} onChange={setModalRingSize} />
                )}

                <div className="mt-7 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">Quantity</span>
                  <div className="flex items-center gap-5 rounded-full border border-border px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => setModalQuantity(Math.max(1, modalQuantity - 1))}
                      className="text-muted-foreground hover:text-foreground p-1 transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="font-semibold text-sm text-foreground">{modalQuantity}</span>
                    <button
                      type="button"
                      onClick={() => setModalQuantity(modalQuantity + 1)}
                      className="text-muted-foreground hover:text-foreground p-1 transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(
                      activeProduct,
                      modalQuantity,
                      modalMetal,
                      isRingCategory(activeProduct.category) ? modalRingSize : undefined
                    );
                    setActiveProduct(null);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-4 text-sm font-semibold uppercase tracking-wider text-background transition-transform hover:scale-[1.02]"
                >
                  <ShoppingBag size={16} /> Add to bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      buildSingleProductWhatsAppUrl({
                        id: activeProduct.id,
                        name: activeProduct.name,
                        category: activeProduct.category,
                        gem: activeProduct.gem,
                        metal: modalMetal,
                        ringSize: isRingCategory(activeProduct.category) ? modalRingSize : undefined,
                        description: activeProduct.description,
                        quantity: modalQuantity,
                      }),
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] text-black hover:bg-[#20bd5a] py-3.5 text-xs font-semibold uppercase tracking-wider transition-transform hover:scale-[1.02] shadow-sm"
                >
                  Inquire / Order via WhatsApp
                </button>
                <Link
                  href={`/products/${encodeURIComponent(activeProduct.id)}`}
                  onClick={() => setActiveProduct(null)}
                  className="block w-full text-center rounded-full border border-border py-3.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-accent transition-colors"
                >
                  View Product Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <FooterSection />
    </div>
  );
}
