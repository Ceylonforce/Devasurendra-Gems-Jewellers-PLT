"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Product } from "@/lib/products";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  category: string;
  gem?: string;
  metal: string;
  ringSize?: string;
  price: number; // Base price in LKR
  image: string;
  description?: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (product: {
    id: string | number;
    name: string;
    category?: string;
    gem?: string;
    metal?: string;
    price: number;
    image: string;
    description?: string;
  }, quantity?: number, selectedMetal?: string, ringSize?: string) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, deltaOrQuantity: number, isAbsolute?: boolean) => void;
  clearCart: () => void;
  totalCount: number;
  totalPriceLKR: number;
  lastAddedName: string | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedName, setLastAddedName] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("dgj_cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {}
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("dgj_cart", JSON.stringify(items));
    } catch {}
  }, [items]);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);
  const toggleCart = () => setIsOpen((prev) => !prev);

  const addToCart = (
    product: {
      id: string | number;
      name: string;
      category?: string;
      gem?: string;
      metal?: string;
      price: number;
      image: string;
      description?: string;
    },
    quantity = 1,
    selectedMetal?: string,
    ringSize?: string
  ) => {
    const metal = selectedMetal || product.metal || "Standard";
    const strId = String(product.id);
    const cartItemId = ringSize ? `${strId}-${metal}-${ringSize}` : `${strId}-${metal}`;

    setItems((currentItems) => {
      const existingIndex = currentItems.findIndex((item) => item.id === cartItemId);
      if (existingIndex > -1) {
        const updated = [...currentItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      } else {
        const newItem: CartItem = {
          id: cartItemId,
          productId: strId,
          name: product.name,
          category: product.category || "Jewellery",
          gem: product.gem,
          metal,
          ...(ringSize ? { ringSize } : {}),
          price: product.price,
          image: product.image,
          description: product.description || "",
          quantity,
        };
        return [...currentItems, newItem];
      }
    });

    setLastAddedName(product.name);
    setTimeout(() => setLastAddedName(null), 3000);
    setIsOpen(true);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("dgj-cart-alert", {
          detail: {
            name: product.name,
            price: product.price,
            image: product.image,
            metal,
            left: 2,
          },
        })
      );
    }
  };

  const removeFromCart = (itemId: string) => {
    setItems((current) => current.filter((item) => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, val: number, isAbsolute = false) => {
    setItems((current) =>
      current
        .map((item) => {
          if (item.id === itemId) {
            const newQty = isAbsolute ? val : item.quantity + val;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalPriceLKR = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalCount,
        totalPriceLKR,
        lastAddedName,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
