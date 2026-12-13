export type RingSizeStandard = "us" | "uk" | "eu" | "sg" | "hk";

export interface RingSizeRow {
  circumferenceMm: string;
  diameterMm: string;
  eu: string;
  us: string;
  uk: string;
  sg: string;
  hk: string;
}

export const RING_SIZE_STANDARDS: { id: RingSizeStandard; label: string; shortLabel: string }[] = [
  { id: "us", label: "US / Canada", shortLabel: "US / CA" },
  { id: "uk", label: "UK / Australia", shortLabel: "UK / AU" },
  { id: "eu", label: "Europe", shortLabel: "EU" },
  { id: "sg", label: "Singapore / Japan", shortLabel: "SG / JP" },
  { id: "hk", label: "Hong Kong", shortLabel: "HK" },
];

export const RING_SIZE_CHART: RingSizeRow[] = [
  { circumferenceMm: "44.2", diameterMm: "14.1", eu: "44", us: "3", uk: "F½", sg: "4", hk: "6" },
  { circumferenceMm: "44.8", diameterMm: "14.3", eu: "45", us: "3½", uk: "G", sg: "5", hk: "" },
  { circumferenceMm: "45.5", diameterMm: "14.5", eu: "", us: "4", uk: "G½", sg: "", hk: "7.5" },
  { circumferenceMm: "46.1", diameterMm: "14.7", eu: "46", us: "", uk: "H", sg: "6", hk: "" },
  { circumferenceMm: "46.8", diameterMm: "14.9", eu: "47", us: "", uk: "H½", sg: "7", hk: "9" },
  { circumferenceMm: "47.4", diameterMm: "15.1", eu: "", us: "", uk: "I", sg: "", hk: "" },
  { circumferenceMm: "48", diameterMm: "15.3", eu: "48", us: "4½", uk: "I½", sg: "8", hk: "10" },
  { circumferenceMm: "48.7", diameterMm: "15.5", eu: "49", us: "5", uk: "J", sg: "", hk: "" },
  { circumferenceMm: "50", diameterMm: "15.9", eu: "50", us: "5½", uk: "K", sg: "8", hk: "10" },
  { circumferenceMm: "51.2", diameterMm: "16.3", eu: "51", us: "", uk: "L", sg: "", hk: "" },
  { circumferenceMm: "51.9", diameterMm: "16.5", eu: "52", us: "6", uk: "L½", sg: "11", hk: "13" },
  { circumferenceMm: "52.5", diameterMm: "16.7", eu: "", us: "", uk: "M", sg: "12", hk: "" },
  { circumferenceMm: "53.1", diameterMm: "16.9", eu: "53", us: "6½", uk: "M½", sg: "13", hk: "14.5" },
  { circumferenceMm: "53.8", diameterMm: "17.1", eu: "", us: "", uk: "N", sg: "", hk: "" },
  { circumferenceMm: "54.4", diameterMm: "17.3", eu: "54", us: "7", uk: "N½", sg: "14", hk: "16" },
  { circumferenceMm: "55.1", diameterMm: "17.5", eu: "55", us: "", uk: "O", sg: "", hk: "" },
  { circumferenceMm: "55.7", diameterMm: "17.7", eu: "", us: "7½", uk: "O½", sg: "15", hk: "17" },
  { circumferenceMm: "56.3", diameterMm: "17.9", eu: "56", us: "", uk: "P", sg: "", hk: "" },
  { circumferenceMm: "57", diameterMm: "18.1", eu: "57", us: "8", uk: "P½", sg: "16", hk: "" },
  { circumferenceMm: "57.2", diameterMm: "18.2", eu: "", us: "", uk: "", sg: "", hk: "18" },
  { circumferenceMm: "57.6", diameterMm: "18.3", eu: "", us: "", uk: "Q", sg: "", hk: "" },
  { circumferenceMm: "58.3", diameterMm: "18.5", eu: "58", us: "8½", uk: "Q½", sg: "17", hk: "19" },
  { circumferenceMm: "58.9", diameterMm: "18.8", eu: "59", us: "", uk: "R", sg: "", hk: "" },
  { circumferenceMm: "59.5", diameterMm: "19", eu: "", us: "9", uk: "R½", sg: "18", hk: "20½" },
  { circumferenceMm: "60.2", diameterMm: "19.2", eu: "60", us: "", uk: "S", sg: "", hk: "" },
  { circumferenceMm: "60.8", diameterMm: "19.4", eu: "61", us: "9½", uk: "S½", sg: "19", hk: "22" },
  { circumferenceMm: "61.4", diameterMm: "19.6", eu: "", us: "", uk: "T", sg: "", hk: "" },
  { circumferenceMm: "62.1", diameterMm: "19.8", eu: "62", us: "10", uk: "T½", sg: "20", hk: "23" },
];

export const DEFAULT_RING_SIZE_INDEX = 14; // US 7 / UK N½ / EU 54 (17.3 mm)

export function isRingCategory(category?: string | null): boolean {
  if (!category) return false;
  const normalized = category.trim().toLowerCase();
  return normalized === "rings" || normalized === "ring";
}

export function formatRingSizeValue(row: RingSizeRow, standard: RingSizeStandard): string {
  const prefixMap: Record<RingSizeStandard, string> = {
    us: "US",
    uk: "UK",
    eu: "EU",
    sg: "SG/JP",
    hk: "HK",
  };
  const val = row[standard];
  if (!val) {
    return `${row.diameterMm} mm (${row.circumferenceMm} mm circ.)`;
  }
  return `${prefixMap[standard]} ${val} (${row.diameterMm} mm)`;
}
