"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Gem } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { buildCartWhatsAppUrl, resolveCartItemProductId } from "@/lib/whatsapp";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeFromCart, totalCount } = useCart();

  // Prevent background scrolling when cart drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeCart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex justify-end">
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <aside
        className="relative flex h-full w-full max-w-full sm:max-w-md flex-col bg-card text-card-foreground shadow-2xl border-l border-border transition-transform duration-300 ease-in-out z-10"
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Cart"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-foreground" />
            <h2 className="font-anton text-lg sm:text-xl uppercase tracking-wider text-foreground">
              Your Bag ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart drawer"
            className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free shipping / assurance message */}
        {/* Free shipping / assurance message */}
        <div className="bg-muted/60 px-4 py-2.5 sm:px-6 text-xs text-muted-foreground flex items-center gap-2 border-b border-border/50">
          <ShieldCheck size={14} className="text-[#a47735] shrink-0" />
          <span>Complimentary insured worldwide shipping &amp; certificates.</span>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto px-4 py-3 sm:px-6 sm:py-4 divide-y divide-border">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                <ShoppingBag size={28} strokeWidth={1.5} />
              </div>
              <h3 className="font-anton text-2xl uppercase tracking-wide text-foreground">Your bag is empty</h3>
              <p className="mt-2 text-xs text-muted-foreground max-w-xs leading-relaxed">
                Explore our collection of rare handcrafted gems and timeless fine jewellery.
              </p>
              <Link
                href="/products"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-widest text-background transition-transform hover:scale-105"
              >
                Discover Collection <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const productHref = `/products/${encodeURIComponent(resolveCartItemProductId(item))}`;
              return (
              <div key={item.id} className="py-3.5 sm:py-4 flex gap-3 sm:gap-4 items-center">
                {/* Thumbnail */}
                <Link
                  href={productHref}
                  onClick={closeCart}
                  className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl bg-muted border border-border hover:opacity-90 transition-opacity"
                >
                  <Image
                    src={item.image || "/placeholder.svg"}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </Link>

                {/* Details */}
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-widest text-muted-foreground truncate">
                        {item.category} {item.gem ? `• ${item.gem}` : ""}
                      </p>
                      <Link
                        href={productHref}
                        onClick={closeCart}
                        className="block text-xs sm:text-sm font-medium text-foreground truncate hover:underline underline-offset-4"
                      >
                        {item.name}
                      </Link>
                      {item.metal && (
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5">Metal: {item.metal}</p>
                      )}
                      {item.ringSize && (
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground mt-0.5">Ring Size: {item.ringSize}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-muted-foreground hover:text-destructive p-2 min-h-[36px] min-w-[36px] flex items-center justify-center transition-colors rounded-full hover:bg-muted"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Quantity & Item Subtotal */}
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-border bg-background px-1.5 py-0.5 sm:px-2 sm:py-1 gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="text-muted-foreground hover:text-foreground h-7 w-7 flex items-center justify-center transition-colors rounded-full hover:bg-muted"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-semibold px-1 text-foreground min-w-[16px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="text-muted-foreground hover:text-foreground h-7 w-7 flex items-center justify-center transition-colors rounded-full hover:bg-muted"
                        aria-label="Increase quantity"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              );
            })
          )}
        </div>

        {/* Footer / Checkout */}
        {items.length > 0 && (
          <div className="border-t border-border bg-card/50 p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground text-xs">
                <span>Shipping &amp; Insurance</span>
                <span className="text-emerald-600 font-medium">Complimentary</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                window.open(
                  buildCartWhatsAppUrl(items),
                  "_blank",
                  "noopener,noreferrer"
                );
              }}
              className="w-full rounded-full bg-[#25D366] text-black hover:bg-[#20bd5a] py-3.5 text-xs font-semibold uppercase tracking-widest transition-transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-md"
            >
              Inquire / Order via WhatsApp
              <ArrowRight size={14} />
            </button>

            <button
              type="button"
              onClick={closeCart}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
            >
              Continue Browsing Collection
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
