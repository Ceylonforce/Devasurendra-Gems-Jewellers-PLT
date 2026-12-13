"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, Heart, Minus, Plus, Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import {
  buildGemstoneFilterGroups,
  getDisplayGemLabel,
  matchesGemstoneFilter,
} from "@/lib/gemstone-filters";
import { buildSingleProductWhatsAppUrl } from "@/lib/whatsapp";
import { RingSizeSelector, getDefaultRingSize } from "@/components/ring-size-selector";
import { MetalSelector } from "@/components/metal-selector";
import { isRingCategory } from "@/lib/ring-sizes";
import { buildMetalFilterOptions, matchesMetalFilter } from "@/lib/metal-filters";
import initialProductsData from "@/data/products.json";

export type Product = {
  id: string | number;
  name: string;
  category: string;
  gem: string;
  metal: string;
  price: number;
  oldPrice?: number | null;
  image: string;
  second?: string | null;
  description: string;
};

const initialProducts: Product[] = initialProductsData as Product[];

const baseCategories = ["All", "Rings", "Necklaces", "Earrings", "Bracelets", "Loose Gemstones", "Bridal Sets"];

const DEFAULT_FEATURED_IDS = ["637", "1046", "639", "623", "645", "1051", "672", "1050"];

export function FeaturedProductsSection() {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [featuredIds, setFeaturedIds] = useState<string[]>(DEFAULT_FEATURED_IDS);
  const [category, setCategory] = useState("All");
  const [gem, setGem] = useState("All");
  const [metal, setMetal] = useState("All");
  const [sort, setSort] = useState("Featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [active, setActive] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedMetal, setSelectedMetal] = useState<string>("");
  const [selectedRingSize, setSelectedRingSize] = useState<string>("");
  const [wishlist, setWishlist] = useState<(string | number)[]>([]);

  const { addToCart } = useCart();

  // Fetch dynamic products & home collection IDs from the API
  useEffect(() => {
    async function loadData() {
      try {
        const [productsRes, homeRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/home-collection"),
        ]);

        if (productsRes.ok) {
          const data = await productsRes.json();
          if (Array.isArray(data) && data.length > 0) {
            setProducts(data);
          }
        }

        if (homeRes.ok) {
          const homeData = await homeRes.json();
          if (Array.isArray(homeData?.productIds) && homeData.productIds.length > 0) {
            setFeaturedIds(homeData.productIds.map(String));
          }
        }
      } catch (err) {
        console.error("Failed to load products from API, using initial catalog:", err);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    document.body.style.overflow = active ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [active]);

  useEffect(() => {
    if (active) {
      setSelectedMetal(active.metal || "18k Gold");
      setSelectedRingSize(isRingCategory(active.category) ? getDefaultRingSize() : "");
      setQuantity(1);
    }
  }, [active]);

  // Dynamically compute available categories & gemstones
  const dynamicCategories = useMemo(() => {
    const custom = products.map((p) => p.category).filter(Boolean);
    const combined = Array.from(new Set([...baseCategories, ...custom]));
    return combined;
  }, [products]);

  const { sapphireOptions, otherGems } = useMemo(
    () => buildGemstoneFilterGroups(products),
    [products]
  );

  const dynamicMetals = useMemo(() => buildMetalFilterOptions(products), [products]);

  const isFiltered = category !== "All" || gem !== "All" || metal !== "All";

  const { visible, totalMatching } = useMemo(() => {
    if (!isFiltered) {
      // Curated showcase managed from /admin (falls back to default signature pieces)
      const byId = new Map(products.map((p) => [String(p.id), p]));
      const curated = featuredIds
        .map((id) => byId.get(id))
        .filter((p): p is Product => Boolean(p));

      const fallbackList = curated.length > 0 ? curated : products.slice(-8).reverse();
      const sorted = [...fallbackList].sort((a, b) =>
        sort === "Name, A to Z" ? a.name.localeCompare(b.name) : sort === "Name, Z to A" ? b.name.localeCompare(a.name) : 0
      );
      return { visible: sorted, totalMatching: products.length };
    }

    const filtered = products.filter(
      (p) =>
        (category === "All" || p.category === category) &&
        matchesGemstoneFilter(p, gem) &&
        matchesMetalFilter(p.metal, metal, "")
    );
    const sorted = [...filtered].sort((a, b) =>
      sort === "Name, A to Z" ? a.name.localeCompare(b.name) : sort === "Name, Z to A" ? b.name.localeCompare(a.name) : 0
    );
    return { visible: sorted.slice(0, 12), totalMatching: sorted.length };
  }, [products, featuredIds, category, gem, metal, sort, isFiltered]);

  const toggleWishlist = (id: string | number) => setWishlist((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);

  const handleAddToCart = (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    addToCart(product, 1, product.metal);
  };

  const handleModalAddToCart = () => {
    if (!active) return;
    addToCart(
      active,
      quantity,
      selectedMetal,
      isRingCategory(active.category) ? selectedRingSize : undefined
    );
    setActive(null);
  };

  return (
    <section id="products" className="relative bg-background px-4 py-24 md:px-12 md:py-36 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-4 text-xs uppercase tracking-[0.3em] text-muted-foreground">The collection</p>
            <h2 className="font-anton text-5xl uppercase tracking-tight md:text-7xl">Gems with a story</h2>
          </div>
          <div className="flex flex-col md:items-end gap-3">
            <p className="max-w-sm text-sm leading-7 text-muted-foreground md:text-right">
              Exceptional stones, crafted in precious metals and made to be passed on.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-foreground hover:opacity-75 transition-opacity"
            >
              Explore Full Collection ({products.length} pieces) <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="inline-flex items-center gap-2 rounded-full border border-foreground bg-foreground px-4 py-2 text-xs text-background transition-transform hover:scale-105"
            >
              <SlidersHorizontal size={14} /> {filtersOpen ? "Hide filters" : "Show filters"}
            </button>
            <span className="px-2 text-xs text-muted-foreground">
              {!isFiltered
                ? `${visible.length} rare signature pieces • ${totalMatching} total`
                : totalMatching > visible.length
                ? `Showing ${visible.length} of ${totalMatching} pieces`
                : `${totalMatching} pieces`}
            </span>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            Sort by:
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-border bg-background px-3 py-2 text-foreground outline-none"
            >
              <option>Featured</option>
              <option>Name, A to Z</option>
              <option>Name, Z to A</option>
            </select>
          </label>
        </div>

        {filtersOpen && (
          <div className="mb-8 grid gap-6 rounded-2xl border border-border bg-card p-5 md:grid-cols-2 lg:grid-cols-3 animate-reveal-up">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest">Category</p>
              <div className="flex flex-wrap gap-2">
                {dynamicCategories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      category === item ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest">Gemstone</p>
                <button
                  type="button"
                  onClick={() => setGem("All")}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    gem === "All" ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
                  }`}
                >
                  All
                </button>
              </div>

              {sapphireOptions.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Sapphires
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {sapphireOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setGem(opt.value)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                          gem === opt.value
                            ? "border-foreground bg-foreground text-background"
                            : "border-border hover:border-foreground"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full border border-black/15 dark:border-white/25 shrink-0"
                          style={{ background: opt.swatch }}
                        />
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {otherGems.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Other Gemstones
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {otherGems.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setGem(item)}
                        className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                          gem === item
                            ? "border-foreground bg-foreground text-background"
                            : "border-border hover:border-foreground"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest">Metal</p>
              <div className="flex flex-wrap gap-2">
                {dynamicMetals.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMetal(item)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      metal === item ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {visible.map((product, index) => (
            <article
              key={product.id}
              className="group cursor-pointer flex flex-col"
              onClick={() => {
                setActive(product);
                setQuantity(1);
              }}
            >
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

                {index < 2 && (
                  <span className="absolute left-2.5 top-2.5 sm:left-3 sm:top-3 rounded-full bg-foreground px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[10px] uppercase tracking-widest text-background font-semibold">
                    New
                  </span>
                )}

                {/* Mobile Tap-to-Add Button */}
                <button
                  type="button"
                  aria-label={`Quick add ${product.name}`}
                  onClick={(e) => handleAddToCart(product, e)}
                  className="md:hidden absolute left-2.5 bottom-2.5 rounded-full bg-white/90 dark:bg-black/80 p-2 text-foreground shadow-md active:scale-90 z-10"
                >
                  <ShoppingBag size={14} />
                </button>

                {/* Desktop Quick Add To Cart on Hover */}
                <div className="hidden md:block absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                  <button
                    type="button"
                    onClick={(e) => handleAddToCart(product, e)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-foreground/90 py-2.5 text-xs font-semibold uppercase tracking-wider text-background backdrop-blur-md transition-all hover:bg-foreground hover:scale-[1.02]"
                  >
                    <ShoppingBag size={14} /> Quick Add
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-3 py-3 sm:py-4">
                <div className="min-w-0">
                  <p className="mb-0.5 text-[10px] sm:text-xs uppercase tracking-widest text-muted-foreground truncate">
                    {product.category} {getDisplayGemLabel(product) ? `• ${getDisplayGemLabel(product)}` : ""}
                  </p>
                  <h3 className="text-xs sm:text-sm font-medium text-foreground truncate">{product.name}</h3>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* View All Products Banner / CTA Button */}
        <div className="mt-16 flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-border bg-card/60 backdrop-blur-sm">
          <h3 className="font-anton text-2xl md:text-3xl uppercase tracking-tight text-foreground">
            Explore The Complete Catalog
          </h3>
          <p className="mt-2 text-sm text-muted-foreground max-w-md">
            Filter by rare gemstones, fine precious metals, bespoke bridal sets, and loose collector stones.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-foreground px-8 py-3.5 text-xs font-semibold uppercase tracking-widest text-background shadow-lg transition-transform hover:scale-105"
          >
            <ShoppingBag size={15} /> View All {products.length} Creations
          </Link>
        </div>
      </div>

      {/* Quick View Modal */}
      {active && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm animate-fade-in"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
          aria-label={active.name}
        >
          <div
            className="grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-card text-card-foreground border border-border md:grid-cols-2 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative min-h-[250px] sm:min-h-[340px] bg-[#f1eee9] dark:bg-[#161616] md:min-h-[560px]">
              <Image src={active.image} alt={active.name} fill className="object-cover" sizes="50vw" />
              <button
                type="button"
                onClick={() => setActive(null)}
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
                  onClick={() => setActive(null)}
                  aria-label="Close quick view"
                  className="absolute right-5 top-5 hidden rounded-full border border-border p-2 text-muted-foreground hover:text-foreground md:block transition-colors"
                >
                  <X size={18} />
                </button>
                <p className="mb-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {active.category} {getDisplayGemLabel(active) ? `• ${getDisplayGemLabel(active)}` : ""}
                </p>
                <h3 className="max-w-xs text-2xl sm:text-3xl font-medium leading-tight text-foreground">{active.name}</h3>
                <p className="mt-6 text-sm leading-7 text-muted-foreground">{active.description}</p>

                <MetalSelector
                  defaultMetal={active.metal}
                  value={selectedMetal}
                  onChange={setSelectedMetal}
                />

                {isRingCategory(active.category) && (
                  <RingSizeSelector value={selectedRingSize} onChange={setSelectedRingSize} />
                )}

                <div className="mt-7 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest text-muted-foreground">Quantity</span>
                  <div className="flex items-center gap-5 rounded-full border border-border px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="text-muted-foreground hover:text-foreground p-1 transition-colors"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="font-semibold text-sm text-foreground">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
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
                  onClick={handleModalAddToCart}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-4 text-sm font-semibold uppercase tracking-wider text-background transition-transform hover:scale-[1.02]"
                >
                  <ShoppingBag size={16} /> Add to bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      buildSingleProductWhatsAppUrl({
                        id: active.id,
                        name: active.name,
                        category: active.category,
                        gem: active.gem,
                        metal: selectedMetal,
                        ringSize: isRingCategory(active.category) ? selectedRingSize : undefined,
                        description: active.description,
                        quantity,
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
                  href={`/products/${encodeURIComponent(String(active.id))}`}
                  onClick={() => setActive(null)}
                  className="block w-full text-center rounded-full border border-border py-3.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-accent transition-colors"
                >
                  View Product Page
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
