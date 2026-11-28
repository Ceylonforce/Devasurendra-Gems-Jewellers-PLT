"use client";

import * as React from "react";
import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Flame, Clock, ShoppingBag, ArrowRight, ShieldCheck } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { cn } from "@/lib/utils";

export interface CartAlertItem {
  name: string;
  left?: number;
  price?: number;
  image?: string;
  metal?: string;
}

interface CartAlertContextType {
  notify: (data: CartAlertItem) => void;
  closeAlert: () => void;
  isAlertOpen: boolean;
  activeAlert: CartAlertItem | null;
}

const CartAlertContext = createContext<CartAlertContextType | undefined>(undefined);

export function useCartAlert() {
  const context = useContext(CartAlertContext);
  if (!context) {
    throw new Error("useCartAlert must be used within a CartAlertProvider");
  }
  return context;
}

/* -------------------------------------------------------------------------- */
/*  Folder Notch SVG Path & Tokens                                             */
/* -------------------------------------------------------------------------- */
const FOLDER_PATH =
  "M-2,151 a16,16 0 0 1 16,-16 h247 " +
  "c26.6,0 59.3,59 76,59 " +
  "h149 a32,32 0 0 1 32,32 v368 " +
  "a32,32 0 0 1 -32,32 h-456 a32,32 0 0 1 -32,-32 Z";

const JEWEL_AURORA_GRADIENT = [
  "radial-gradient(58% 76% at 76% 114%, rgba(212,175,55,0.7) 0%, rgba(164,119,53,0.4) 34%, rgba(0,0,0,0) 72%)",
  "radial-gradient(105% 95% at 28% 136%, rgba(184,134,11,0.6) 0%, rgba(90,40,15,0.35) 46%, rgba(0,0,0,0) 80%)",
  "linear-gradient(172deg, #181512 0%, #291d12 40%, #422d14 74%, #5a3e1c 100%)",
].join(",");

const SPRING_CONFIG = {
  type: "spring",
  stiffness: 280,
  damping: 24,
  mass: 0.9,
} as const;

export function CartAlertProvider({
  children,
  checkoutHref = "/products",
}: {
  children: React.ReactNode;
  checkoutHref?: string;
}) {
  const [activeAlert, setActiveAlert] = useState<CartAlertItem | null>(null);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(600); // 10 minutes reservation timer
  const { openCart } = useCart();

  const notify = useCallback((data: CartAlertItem) => {
    setActiveAlert({
      name: data.name,
      left: data.left ?? Math.floor(Math.random() * 2) + 1, // 1 or 2 pieces left
      price: data.price,
      image: data.image,
      metal: data.metal,
    });
    setSecondsRemaining(600); // Reset timer to 10:00
    setIsAlertOpen(true);
  }, []);

  const closeAlert = useCallback(() => {
    setIsAlertOpen(false);
  }, []);

  // Countdown timer for urgency
  useEffect(() => {
    if (!isAlertOpen) return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isAlertOpen]);

  // Listen to global cart add events
  useEffect(() => {
    function handleGlobalCartAdd(e: Event) {
      const customEvent = e as CustomEvent<CartAlertItem>;
      if (customEvent.detail) {
        notify(customEvent.detail);
      }
    }
    window.addEventListener("dgj-cart-alert", handleGlobalCartAdd);
    return () => window.removeEventListener("dgj-cart-alert", handleGlobalCartAdd);
  }, [notify]);

  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  const gradientId = React.useId();

  return (
    <CartAlertContext.Provider value={{ notify, closeAlert, isAlertOpen, activeAlert }}>
      {children}

      {/* Floating Hurry-Up FolderCard Mini Alert */}
      <AnimatePresence>
        {isAlertOpen && activeAlert && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={SPRING_CONFIG}
            className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-[120] w-[310px] sm:w-[330px] max-w-[calc(100vw-2rem)] select-none [container-type:inline-size]"
            style={{
              fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            }}
          >
            {/* Outer Luxury Bezel */}
            <div className="relative box-border w-full rounded-2xl bg-[#0c0c0e]/95 p-2 text-white shadow-[0_16px_48px_rgba(0,0,0,0.55),0_0_0_1px_rgba(255,255,255,0.12)] backdrop-blur-2xl">
              {/* Close Button */}
              <button
                type="button"
                onClick={closeAlert}
                aria-label="Dismiss hurry up alert"
                className="absolute right-3 top-3 z-30 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 text-white/70 hover:text-white hover:bg-black/90 transition-colors shadow-sm"
              >
                <X size={14} />
              </button>

              {/* Inner Folder Card Surface */}
              <div className="relative h-[240px] w-full overflow-hidden rounded-xl bg-[#141416]">
                {/* Cover Top Half: Product Image or Gold Aurora Gradient */}
                <div className="absolute left-0 right-0 top-0 h-[52%] overflow-hidden">
                  {activeAlert.image ? (
                    <img
                      src={activeAlert.image}
                      alt={activeAlert.name}
                      className="h-full w-full object-cover opacity-90 transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div aria-hidden style={{ background: JEWEL_AURORA_GRADIENT }} className="h-full w-full" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-black/20" />

                  {/* Urgency Badge overlay on image */}
                  <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-amber-400 backdrop-blur-md border border-amber-500/30">
                    <Flame size={12} className="text-amber-400 animate-pulse" />
                    <span>High Demand Piece</span>
                  </div>
                </div>

                {/* Notched Folder Panel front */}
                <div className="absolute -left-px -right-px inset-y-0 overflow-hidden">
                  <div className="absolute inset-0">
                    <svg
                      aria-hidden
                      viewBox="0 0 516 494"
                      preserveAspectRatio="none"
                      className="absolute inset-0 block h-full w-full"
                    >
                      <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22201e" />
                          <stop offset="100%" stopColor="#141416" />
                        </linearGradient>
                      </defs>
                      <path
                        d={FOLDER_PATH}
                        fill={`url(#${gradientId})`}
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="1.5"
                      />
                    </svg>

                    {/* Content inside the folder notch */}
                    <div className="absolute left-4 top-[84px] right-4 leading-tight">
                      <div className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#d4af37]">
                        <ShieldCheck size={13} />
                        <span>Reserved in your bag</span>
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-white truncate max-w-[240px]">
                        {activeAlert.name}
                      </h4>
                      <p className="mt-0.5 text-[11px] text-white/60">
                        Only <span className="font-semibold text-amber-300">{activeAlert.left ?? 2} pieces</span> left in our vault
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Controls & Reservation Countdown */}
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between border-t border-white/10 pt-2.5">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Clock size={13} className="text-amber-400 animate-spin-slow" />
                    <div>
                      <p className="text-[9px] uppercase tracking-wider text-white/50">Expires in</p>
                      <p className="text-xs font-mono font-bold text-amber-300">{formattedTime}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      closeAlert();
                      openCart();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#b8860b] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-black shadow-md transition-transform hover:scale-105 active:scale-95"
                  >
                    <ShoppingBag size={12} /> View Bag <ArrowRight size={11} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </CartAlertContext.Provider>
  );
}

export function AddToCartButton({
  product,
  className = "rounded-full bg-foreground px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-background transition-transform hover:scale-105",
  children,
}: {
  product: { id?: string | number; name: string; price: number; image: string; stock?: number; metal?: string; category?: string };
  className?: string;
  children?: React.ReactNode;
}) {
  const { notify } = useCartAlert();
  const { addToCart } = useCart();

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        addToCart(product);
        notify({ name: product.name, left: product.stock ?? 2, price: product.price, image: product.image, metal: product.metal });
      }}
    >
      {children || "Add to cart"}
    </button>
  );
}

