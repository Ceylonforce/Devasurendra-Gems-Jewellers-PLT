"use client";

import React, { useMemo, useState } from "react";
import { Ruler, X } from "lucide-react";
import {
  DEFAULT_RING_SIZE_INDEX,
  RING_SIZE_CHART,
  RING_SIZE_STANDARDS,
  formatRingSizeValue,
  type RingSizeRow,
  type RingSizeStandard,
} from "@/lib/ring-sizes";

interface RingSizeSelectorProps {
  value: string;
  onChange: (size: string) => void;
}

const CUSTOM_SIZE_LABEL = "Custom / Need Sizing Help";

export function RingSizeSelector({ value, onChange }: RingSizeSelectorProps) {
  const [standard, setStandard] = useState<RingSizeStandard>("us");
  const [chartOpen, setChartOpen] = useState(false);

  const availableRows = useMemo(
    () => RING_SIZE_CHART.filter((row) => Boolean(row[standard])),
    [standard]
  );

  const selectedRow = useMemo(() => {
    if (!value || value === CUSTOM_SIZE_LABEL) return null;
    return (
      RING_SIZE_CHART.find((row) =>
        RING_SIZE_STANDARDS.some((std) => formatRingSizeValue(row, std.id) === value)
      ) ?? null
    );
  }, [value]);

  const handleSelectRow = (row: RingSizeRow, std: RingSizeStandard = standard) => {
    if (row[std]) {
      onChange(formatRingSizeValue(row, std));
      return;
    }
    // Fallback if row clicked from full chart doesn't have a value in current standard
    const fallbackStd = RING_SIZE_STANDARDS.find((s) => Boolean(row[s.id]))?.id ?? "us";
    setStandard(fallbackStd);
    onChange(formatRingSizeValue(row, fallbackStd));
  };

  const handleStandardChange = (nextStd: RingSizeStandard) => {
    setStandard(nextStd);
    if (selectedRow && selectedRow[nextStd]) {
      onChange(formatRingSizeValue(selectedRow, nextStd));
    }
  };

  const equivalents = useMemo(() => {
    if (!selectedRow) return null;
    const parts: string[] = [];
    if (selectedRow.us && standard !== "us") parts.push(`US ${selectedRow.us}`);
    if (selectedRow.uk && standard !== "uk") parts.push(`UK ${selectedRow.uk}`);
    if (selectedRow.eu && standard !== "eu") parts.push(`EU ${selectedRow.eu}`);
    if (selectedRow.sg && standard !== "sg") parts.push(`SG/JP ${selectedRow.sg}`);
    if (selectedRow.hk && standard !== "hk") parts.push(`HK ${selectedRow.hk}`);
    return parts;
  }, [selectedRow, standard]);

  return (
    <div className="mt-7">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Ring Size</p>
        <button
          type="button"
          onClick={() => setChartOpen(true)}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-foreground/80 hover:text-foreground underline underline-offset-4 transition-colors"
        >
          <Ruler size={12} />
          Size Chart
        </button>
      </div>

      {/* Region / Standard Switcher */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {RING_SIZE_STANDARDS.map((std) => {
          const active = standard === std.id;
          return (
            <button
              key={std.id}
              type="button"
              onClick={() => handleStandardChange(std.id)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider transition-colors ${
                active
                  ? "bg-muted text-foreground border border-foreground/40"
                  : "text-muted-foreground hover:text-foreground border border-transparent hover:border-border"
              }`}
            >
              {std.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Size Pills */}
      <div className="flex flex-wrap gap-1.5">
        {availableRows.map((row) => {
          const formatted = formatRingSizeValue(row, standard);
          const isSelected = value === formatted;
          return (
            <button
              key={`${standard}-${row.circumferenceMm}-${row[standard]}`}
              type="button"
              onClick={() => handleSelectRow(row)}
              className={`min-w-[2.5rem] rounded-full border px-3 py-1.5 text-xs transition-colors ${
                isSelected
                  ? "border-foreground bg-foreground text-background font-medium"
                  : "border-border text-foreground hover:border-foreground"
              }`}
            >
              {row[standard]}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onChange(CUSTOM_SIZE_LABEL)}
          className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
            value === CUSTOM_SIZE_LABEL
              ? "border-foreground bg-foreground text-background font-medium"
              : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
          }`}
        >
          {CUSTOM_SIZE_LABEL}
        </button>
      </div>

      {/* Selected Size Measurement & Equivalents */}
      {selectedRow && (
        <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">
          Inside Ø <span className="font-medium text-foreground">{selectedRow.diameterMm} mm</span> • Circumference{" "}
          <span className="font-medium text-foreground">{selectedRow.circumferenceMm} mm</span>
          {equivalents && equivalents.length > 0 ? ` • ${equivalents.join(" • ")}` : ""}
        </p>
      )}

      {/* Ring Size Chart Modal */}
      {chartOpen && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setChartOpen(false)}
        >
          <div
            className="relative flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Ring Size Chart"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
              <div>
                <h4 className="font-anton text-xl uppercase tracking-wide text-foreground">Ring Size Chart</h4>
                <p className="mt-1 text-xs text-muted-foreground">
                  Use a piece of string &amp; ruler to measure an existing ring, or order a ring sizer from us. Click any row to select that size.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChartOpen(false)}
                aria-label="Close ring size chart"
                className="rounded-full border border-border p-2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4 sm:p-6">
              <table className="w-full border-collapse text-center text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-2.5 py-2.5">Circumference (mm)</th>
                    <th className="px-2.5 py-2.5">Diameter (mm)</th>
                    <th className="px-2.5 py-2.5">Europe</th>
                    <th className="px-2.5 py-2.5">US / Canada</th>
                    <th className="px-2.5 py-2.5">UK / Australia</th>
                    <th className="px-2.5 py-2.5">Singapore / Japan</th>
                    <th className="px-2.5 py-2.5">Hong Kong</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {RING_SIZE_CHART.map((row) => {
                    const isCurrent = selectedRow?.circumferenceMm === row.circumferenceMm && selectedRow?.diameterMm === row.diameterMm;
                    return (
                      <tr
                        key={`${row.circumferenceMm}-${row.diameterMm}`}
                        onClick={() => {
                          handleSelectRow(row);
                          setChartOpen(false);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isCurrent
                            ? "bg-foreground/10 font-semibold text-foreground"
                            : "hover:bg-muted/50 text-foreground/90"
                        }`}
                      >
                        <td className="px-2.5 py-2">{row.circumferenceMm}</td>
                        <td className="px-2.5 py-2">{row.diameterMm}</td>
                        <td className="px-2.5 py-2">{row.eu || "—"}</td>
                        <td className="px-2.5 py-2">{row.us || "—"}</td>
                        <td className="px-2.5 py-2">{row.uk || "—"}</td>
                        <td className="px-2.5 py-2">{row.sg || "—"}</td>
                        <td className="px-2.5 py-2">{row.hk || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function getDefaultRingSize(): string {
  return formatRingSizeValue(RING_SIZE_CHART[DEFAULT_RING_SIZE_INDEX], "us");
}
