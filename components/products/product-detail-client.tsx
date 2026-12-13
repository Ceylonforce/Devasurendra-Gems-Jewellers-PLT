"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import AnimatedThemeToggler from "@/components/ui/animated-theme-toggler";
import { FooterSection } from "@/components/sections/footer-section";
import { useCart } from "@/lib/cart-context";
import type { Product } from "@/lib/products";
import { buildSingleProductWhatsAppUrl, getProductUrl } from "@/lib/whatsapp";

export function ProductDetailClient({ product }: { product: Product }) {
  const [selectedMetal, setSelectedMetal] = useState(
    product.metal || "18k Gold"
  );
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(product.image);
  const [copied, setCopied] = useState(false);

  const { addToCart, totalCount, toggleCart } = useCart();

  const galleryImages = [product.image, product.second].filter(
    (img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx
  );

  const metalOptions = [
    product.metal,
    "Rose Gold",
    "White Gold",
    "Platinum",
    "Silver",
  ].filter(
    (m, idx, arr): m is string => Boolean(m) && arr.indexOf(m) === idx
  );

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getProductUrl(product.id));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Sticky Header matching Products Catalog */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md transition-all">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-2.5 sm:px-4 sm:py-3 md:px-8">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/products"
              aria-label="Back to Collection"
              className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1.5 sm:px-3 text-xs font-medium text-muted-foreground transition-all hover:border-foreground hover:text-foreground hover:bg-background"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Collection</span>
            </Link>

            <Link
              href="/"
              aria-label="DGJ Home"
              className="flex h-8 sm:h-9 w-20 sm:w-28 items-center transition-opacity hover:opacity-80"
            >
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-N1Vl4bB8ckUFcUyFW9t68vL4fvcL40.png"
                alt="DGJ crown emblem"
                className="h-full w-full object-contain object-left"
              />
            </Link>
          </div>

          <div className="hidden md:flex flex-col items-center">
            <span className="font-anton text-sm uppercase tracking-widest text-foreground">
              The Collection
            </span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Devasurendra Gems &amp; Jewellers
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <AnimatedThemeToggler />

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
        <nav
          className="flex items-center gap-2 text-xs text-muted-foreground mb-8 flex-wrap"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <Link
            href="/products"
            className="hover:text-foreground transition-colors"
          >
            All Products
          </Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[240px] sm:max-w-md">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-12 items-start">
          {/* Product Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#f1eee9] dark:bg-[#161616] border border-border">
              <Image
                src={activeImage}
                alt={product.name}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-3">
                {galleryImages.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`relative h-20 w-16 overflow-hidden rounded-xl border transition-all bg-[#f1eee9] dark:bg-[#161616] ${
                      activeImage === img
                        ? "border-foreground ring-1 ring-foreground"
                        : "border-border opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details & Inquiry Actions */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-8 md:p-10 shadow-sm">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {product.category} {product.gem ? `• ${product.gem}` : ""}
                </p>
                <span className="inline-flex items-center rounded-full border border-border bg-muted/60 px-3 py-1 text-[11px] font-mono text-muted-foreground">
                  Product ID: #{product.id}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-medium leading-tight text-foreground">
                {product.name}
              </h1>

              {product.description && (
                <p className="mt-6 text-sm leading-7 text-muted-foreground">
                  {product.description}
                </p>
              )}

              <div className="mt-8">
                <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">
                  Metal / Colour
                </p>
                <div className="flex flex-wrap gap-2">
                  {metalOptions.map((m) => {
                    const isSelected = selectedMetal === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSelectedMetal(m)}
                        className={`rounded-full border px-4 py-2 text-xs transition-colors ${
                          isSelected
                            ? "border-foreground bg-foreground text-background font-medium"
                            : "border-border text-foreground hover:border-foreground"
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-muted-foreground">
                  Quantity
                </span>
                <div className="flex items-center gap-5 rounded-full border border-border px-3 py-1.5">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="text-muted-foreground hover:text-foreground p-1 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-semibold text-sm text-foreground">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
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
                onClick={() => addToCart(product, quantity, selectedMetal)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-4 text-sm font-semibold uppercase tracking-wider text-background transition-transform hover:scale-[1.02]"
              >
                <ShoppingBag size={16} /> Add to bag
              </button>

              <button
                type="button"
                onClick={() => {
                  window.open(
                    buildSingleProductWhatsAppUrl({
                      id: product.id,
                      name: product.name,
                      category: product.category,
                      gem: product.gem,
                      metal: selectedMetal,
                      description: product.description,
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

              <button
                type="button"
                onClick={handleCopyLink}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-border py-3.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-accent transition-colors"
              >
                {copied ? (
                  <>
                    <Check size={14} /> Link Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copy Product Link
                  </>
                )}
              </button>

              <div className="pt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck size={14} className="text-[#a47735] shrink-0" />
                <span>
                  Certified authentic gemstone &amp; insured worldwide delivery from Galle Fort.
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
}
