export interface GemstoneFilterableProduct {
  gem?: string;
  name?: string;
  description?: string;
}

export const ALL_SAPPHIRES_FILTER = "All Sapphires";

export interface SapphireVarietyDefinition {
  value: string;
  label: string;
  pattern: RegExp;
  swatch: string;
}

export const SAPPHIRE_VARIETIES: readonly SapphireVarietyDefinition[] = [
  {
    value: "Blue Sapphire",
    label: "Blue Sapphire",
    pattern: /(?:\bblue\s+sapph?ire?|\bcornflower\b|\bconflower\b|\broyal\s+blue\b)/i,
    swatch: "#1d4ed8",
  },
  {
    value: "Yellow Sapphire",
    label: "Yellow Sapphire",
    pattern: /(?:\byellow\s+sapph?ire?|\bgolden\s+sapph?ire?)/i,
    swatch: "#eab308",
  },
  {
    value: "Pink Sapphire",
    label: "Pink Sapphire",
    pattern: /\bpink\s+sapph?ire?/i,
    swatch: "#ec4899",
  },
  {
    value: "White Sapphire",
    label: "White Sapphire",
    pattern: /(?:\bwhite\s+sapph?ire?|\bwhitsapp?ire?|\bwhitsappir)/i,
    swatch: "#e5e7eb",
  },
  {
    value: "Teal Sapphire",
    label: "Teal Sapphire",
    pattern: /(?:\bteal\s+sapph?ire?|\bpeacock\s+sapph?ire?)/i,
    swatch: "#0d9488",
  },
  {
    value: "Green Sapphire",
    label: "Green Sapphire",
    pattern: /\bgreen\s+sapph?ire?/i,
    swatch: "#16a34a",
  },
  {
    value: "Padparadscha / Orange Sapphire",
    label: "Padparadscha / Orange Sapphire",
    pattern: /(?:\borange\s+sapph?ire?|\bpadparadscha\b|\bpaparacha\b|\bpadmaraga\b)/i,
    swatch: "#f97316",
  },
  {
    value: "Purple Sapphire",
    label: "Purple Sapphire",
    pattern: /(?:\bpurple\s+sapph?ire?|\bviolet\s+sapph?ire?)/i,
    swatch: "#9333ea",
  },
  {
    value: "Multi-Color Sapphire",
    label: "Multi-Color Sapphire",
    pattern:
      /(?:\bmulti[\s-]*(?:colou?r|clouer)\s+sapph?ire?|\brainbow\s+.*sapph?ire?|\brainbow\s+multi)/i,
    swatch: "linear-gradient(135deg, #2563eb, #ec4899, #eab308, #16a34a)",
  },
  {
    value: "Star Sapphire",
    label: "Star Sapphire",
    pattern: /\bstar\s+sapph?ire?/i,
    swatch: "#60a5fa",
  },
  {
    value: "Lab Sapphire",
    label: "Lab Sapphire",
    pattern: /\blab\s+(?:[a-z]+\s+)?sapph?ire?/i,
    swatch: "#3b82f6",
  },
] as const;

const GENERAL_SAPPHIRE_PATTERN = /(?:sapph?ir|cornflower|conflower|padparadscha)/i;

function getSearchableText(product: GemstoneFilterableProduct): string {
  return `${product.gem ?? ""} ${product.name ?? ""} ${product.description ?? ""}`;
}

export function isSapphireProduct(product: GemstoneFilterableProduct): boolean {
  const text = getSearchableText(product);
  if (GENERAL_SAPPHIRE_PATTERN.test(text)) {
    return true;
  }
  return SAPPHIRE_VARIETIES.some((variety) => variety.pattern.test(text));
}

export function getProductSapphireVarieties(
  product: GemstoneFilterableProduct
): string[] {
  const matched: string[] = [];
  const rawGem = product.gem?.trim().toLowerCase() ?? "";
  const text = getSearchableText(product);

  for (const variety of SAPPHIRE_VARIETIES) {
    if (
      rawGem === variety.value.toLowerCase() ||
      variety.pattern.test(text)
    ) {
      matched.push(variety.value);
    }
  }

  return matched;
}

export function isSapphireFilter(value: string): boolean {
  if (value === ALL_SAPPHIRES_FILTER || value === "Sapphire") {
    return true;
  }
  return SAPPHIRE_VARIETIES.some((v) => v.value === value);
}

export function matchesGemstoneFilter(
  product: GemstoneFilterableProduct,
  selectedGem: string
): boolean {
  if (!selectedGem || selectedGem === "All") {
    return true;
  }

  if (selectedGem === ALL_SAPPHIRES_FILTER || selectedGem === "Sapphire") {
    return isSapphireProduct(product);
  }

  if (SAPPHIRE_VARIETIES.some((v) => v.value === selectedGem)) {
    if (product.gem?.trim().toLowerCase() === selectedGem.toLowerCase()) {
      return true;
    }
    return getProductSapphireVarieties(product).includes(selectedGem);
  }

  return product.gem === selectedGem;
}

export interface SapphireFilterOption {
  value: string;
  label: string;
  count: number;
  swatch: string;
}

export interface GemstoneFilterGroups {
  sapphireOptions: SapphireFilterOption[];
  otherGems: string[];
}

export function buildGemstoneFilterGroups(
  products: GemstoneFilterableProduct[]
): GemstoneFilterGroups {
  const allSapphireCount = products.filter(isSapphireProduct).length;
  const sapphireOptions: SapphireFilterOption[] = [];

  if (allSapphireCount > 0) {
    sapphireOptions.push({
      value: ALL_SAPPHIRES_FILTER,
      label: ALL_SAPPHIRES_FILTER,
      count: allSapphireCount,
      swatch: "linear-gradient(135deg, #1d4ed8, #60a5fa, #ec4899, #eab308)",
    });
  }

  const coveredSapphireValues = new Set<string>(["sapphire"]);

  for (const variety of SAPPHIRE_VARIETIES) {
    const count = products.filter((p) =>
      matchesGemstoneFilter(p, variety.value)
    ).length;
    if (count > 0) {
      sapphireOptions.push({
        value: variety.value,
        label: variety.label,
        count,
        swatch: variety.swatch,
      });
      coveredSapphireValues.add(variety.value.toLowerCase());
    }
  }

  const otherSet = new Set<string>();
  for (const product of products) {
    const rawGem = product.gem?.trim();
    if (!rawGem) continue;
    if (coveredSapphireValues.has(rawGem.toLowerCase())) continue;
    otherSet.add(rawGem);
  }

  return {
    sapphireOptions,
    otherGems: Array.from(otherSet),
  };
}

export function getDisplayGemLabel(product: GemstoneFilterableProduct): string {
  const rawGem = product.gem?.trim() ?? "";
  if (rawGem.toLowerCase() === "sapphire") {
    const varieties = getProductSapphireVarieties(product);
    if (varieties.length > 0) {
      const nonLab = varieties.find((v) => v !== "Lab Sapphire");
      return nonLab ?? varieties[0];
    }
  }
  return rawGem;
}
