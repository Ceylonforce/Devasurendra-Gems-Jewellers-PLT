"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import { ChevronDown, Check } from "lucide-react";

export type CurrencyCode = "LKR" | "USD" | "EUR" | "GBP" | "AED";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateFromLKR: number; // 1 LKR = X target currency
  decimals: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  LKR: { code: "LKR", symbol: "Rs.", name: "Sri Lankan Rupee", rateFromLKR: 1, decimals: 0 },
  USD: { code: "USD", symbol: "$", name: "US Dollar", rateFromLKR: 1 / 305, decimals: 2 },
  EUR: { code: "EUR", symbol: "€", name: "Euro", rateFromLKR: 1 / 330, decimals: 2 },
  GBP: { code: "GBP", symbol: "£", name: "British Pound", rateFromLKR: 1 / 390, decimals: 2 },
  AED: { code: "AED", symbol: "AED", name: "UAE Dirham", rateFromLKR: 1 / 83, decimals: 2 },
};

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatPrice: (amountInLKR: number) => string;
  convertPrice: (amountInLKR: number) => number;
  currentConfig: CurrencyConfig;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("LKR");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dgj_currency") as CurrencyCode;
      if (saved && CURRENCIES[saved]) {
        setCurrencyState(saved);
      }
    } catch {
      // localStorage may fail in private mode
    }
  }, []);

  const setCurrency = (code: CurrencyCode) => {
    if (CURRENCIES[code]) {
      setCurrencyState(code);
      try {
        localStorage.setItem("dgj_currency", code);
      } catch {}
    }
  };

  const currentConfig = useMemo(() => CURRENCIES[currency], [currency]);

  const convertPrice = useMemo(() => {
    return (amountInLKR: number) => {
      const converted = amountInLKR * currentConfig.rateFromLKR;
      return currentConfig.decimals === 0 ? Math.round(converted) : Number(converted.toFixed(2));
    };
  }, [currentConfig]);

  const formatPrice = useMemo(() => {
    return (amountInLKR: number) => {
      const converted = convertPrice(amountInLKR);
      const formattedNum = converted.toLocaleString(undefined, {
        minimumFractionDigits: currentConfig.decimals,
        maximumFractionDigits: currentConfig.decimals,
      });

      if (currency === "LKR") {
        return `Rs. ${formattedNum}`;
      } else if (currency === "AED") {
        return `AED ${formattedNum}`;
      } else {
        return `${currentConfig.symbol}${formattedNum}`;
      }
    };
  }, [convertPrice, currentConfig, currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, convertPrice, currentConfig }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return context;
}

export function CurrencySelector({ className = "" }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-background/80 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-md transition-all duration-200 hover:border-foreground/30 hover:bg-background"
        aria-expanded={open}
        aria-label="Select Currency"
      >
        <span className="font-semibold tracking-wider">{currency}</span>
        <span className="text-muted-foreground">({CURRENCIES[currency].symbol})</span>
        <ChevronDown size={12} className={`text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-44 origin-top-right rounded-xl border border-border bg-card/95 p-1.5 text-card-foreground shadow-xl backdrop-blur-xl z-[100] animate-scale-in">
          <div className="px-2 py-1 text-[10px] uppercase font-semibold tracking-widest text-muted-foreground">
            Currency
          </div>
          {Object.values(CURRENCIES).map((curr) => {
            const isSelected = curr.code === currency;
            return (
              <button
                key={curr.code}
                type="button"
                onClick={() => {
                  setCurrency(curr.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition-colors ${
                  isSelected
                    ? "bg-foreground text-background font-medium"
                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{curr.code}</span>
                  <span className={isSelected ? "text-background/80" : "text-muted-foreground"}>{curr.symbol}</span>
                </div>
                {isSelected && <Check size={13} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
