export const GOLD_KARATS = ["9k", "14k", "18k", "22k"] as const;
export type GoldKarat = (typeof GOLD_KARATS)[number];

const KARAT_GOLD_PATTERN = /^\d+k\s+gold$/i;

export function buildMetalFilterOptions(
  products: Array<{ metal?: string | null }>,
  baseMetals: string[] = ["All", "Gold", "Rose Gold", "White Gold", "Platinum", "Silver"]
): string[] {
  const custom = products
    .map((p) => p.metal?.trim() || "")
    .filter((m) => Boolean(m) && !KARAT_GOLD_PATTERN.test(m));

  return Array.from(new Set([...baseMetals, ...custom]));
}

export function matchesMetalFilter(
  productMetal: string | undefined | null,
  selectedMetal: string,
  selectedKarat: string
): boolean {
  if (selectedMetal === "All") return true;

  const normalized = (productMetal || "").trim();
  if (selectedMetal === "Gold") {
    const lower = normalized.toLowerCase();
    if (!selectedKarat) {
      return lower.includes("gold");
    }
    return lower.includes(selectedKarat.toLowerCase()) && lower.includes("gold");
  }

  return normalized === selectedMetal;
}

export function isGoldMetal(metal?: string | null): boolean {
  return Boolean(metal && metal.toLowerCase().includes("gold"));
}

export function stripKaratPrefix(metal: string): string {
  return metal.replace(/^\d+k\s+/i, "").trim();
}

export function extractKarat(metal?: string | null): string {
  if (!metal) return "";
  const match = metal.match(/^(\d+k)\s+/i);
  return match ? match[1].toLowerCase() : "";
}

export function applyKaratToMetal(metal: string, karat: string): string {
  const base = stripKaratPrefix(metal);
  if (!karat) return base;
  return `${karat} ${base}`;
}
