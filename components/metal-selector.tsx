"use client";

import React, { useMemo } from "react";
import {
  GOLD_KARATS,
  applyKaratToMetal,
  extractKarat,
  stripKaratPrefix,
} from "@/lib/metal-filters";

interface MetalSelectorProps {
  defaultMetal?: string | null;
  value: string;
  onChange: (metal: string) => void;
}

export function MetalSelector({ defaultMetal, value, onChange }: MetalSelectorProps) {
  const metalOptions = useMemo(() => {
    const baseDefault = defaultMetal ? stripKaratPrefix(defaultMetal) : "Gold";
    const candidates = [baseDefault, "Gold", "Rose Gold", "White Gold", "Platinum", "Silver"].filter(Boolean);
    return Array.from(new Set(candidates));
  }, [defaultMetal]);

  const currentBase = stripKaratPrefix(value || defaultMetal || "Gold");
  const currentKarat = extractKarat(value);
  const showKaratSelector = currentBase === "Gold";

  const handleSelectBase = (base: string) => {
    if (base === "Gold") {
      const karatToKeep = currentKarat || extractKarat(defaultMetal) || "18k";
      onChange(applyKaratToMetal("Gold", karatToKeep));
    } else {
      onChange(base);
    }
  };

  const handleSelectKarat = (karat: string) => {
    onChange(applyKaratToMetal("Gold", karat));
  };

  return (
    <div className="mt-8">
      <p className="mb-3 text-xs uppercase tracking-widest text-muted-foreground">Metal / Colour</p>
      <div className="flex flex-wrap gap-2">
        {metalOptions.map((m) => {
          const isSelected = currentBase === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => handleSelectBase(m)}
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

      {showKaratSelector && (
        <div className="mt-4">
          <p className="mb-2 text-[11px] uppercase tracking-widest text-muted-foreground">
            Gold Karat
          </p>
          <div className="flex flex-wrap gap-2">
            {GOLD_KARATS.map((karat) => {
              const isSelected = currentKarat === karat;
              return (
                <button
                  key={karat}
                  type="button"
                  onClick={() => handleSelectKarat(karat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                    isSelected
                      ? "border-foreground bg-foreground text-background font-medium"
                      : "border-border text-foreground hover:border-foreground"
                  }`}
                >
                  {karat}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
