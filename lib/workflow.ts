import { CatalogueItem, ContentEntry, StorageAddress, TrackingRecord } from "./types";
import { isRecordLate } from "./seeds";

export interface PartSectionOption {
  code: string;
  label: string;
}

export const PART_SECTION_CODES: PartSectionOption[] = [
  { code: "010", label: "Underframe" },
  { code: "021", label: "Fasteners & Hardware" },
  { code: "060", label: "Roof" },
  { code: "130", label: "Air Brake" },
  { code: "150", label: "Toilet & Washroom" },
  { code: "200", label: "Air Conditioning (HVAC)" },
  { code: "220", label: "Seats & Furnishings" },
  { code: "270", label: "Interior Panels & Partitions" },
  { code: "300", label: "Side & Access Doors" },
  { code: "380", label: "Water System & Piping" },
  { code: "420", label: "Lighting" },
  { code: "490", label: "Electrical & Battery" },
  { code: "500", label: "Vestibule & End Doors" },
];

export interface PartSuffixOption {
  suffix: string;
  shortLabel: string;
  label: string;
  dnb: string;
  routeHint: string;
}

export const PART_SUFFIX_OPTIONS: PartSuffixOption[] = [
  {
    suffix: "-U",
    shortLabel: "-U (Used · In-house P22)",
    label: "-U · Used part (rebuild in-house at P22)",
    dnb: "Used",
    routeHint: "Used part removed at P1. Highlights P22 (in-house rebuild) when routing.",
  },
  {
    suffix: "-URR",
    shortLabel: "-URR (Used · External P77)",
    label: "-URR · Used Repair & Return (external supplier at P77)",
    dnb: "UsedRepairReturn",
    routeHint: "Used part removed at P1. Highlights P77 (outside supplier) when routing.",
  },
  {
    suffix: "",
    shortLabel: "No suffix (New / Regular)",
    label: "No suffix · Regular new part (purchased)",
    dnb: "Regular",
    routeHint: "Brand-new component for systematic installation. Triggers purchasing on a BOM.",
  },
  {
    suffix: "-R",
    shortLabel: "-R (Reused · Ready after P22)",
    label: "-R · Reused single part (reconditioned at P22)",
    dnb: "Reused",
    routeHint: "Single part reconditioned in-house at P22 and ready for installation.",
  },
  {
    suffix: "-P22",
    shortLabel: "-P22 (Assembly · Made at P22)",
    label: "-P22 · Reconditioned assembly built at P22",
    dnb: "Reused",
    routeHint: "Multi-part assembly rebuilt at P22 and ready for installation.",
  },
  {
    suffix: "-RR",
    shortLabel: "-RR (Returned from P77 vendor)",
    label: "-RR · Repair & Return (returned from outside supplier)",
    dnb: "RepairReturn",
    routeHint: "Part reconditioned by an outside vendor (P77) and ready for installation.",
  },
];

export const PART_UOM_OPTIONS = [
  "Each",
  "Kit",
  "Feet",
  "Inches",
  "Litre",
  "Gallon",
  "Kilograms",
  "Meter",
];

export const PART_CLASSIFICATION_OPTIONS = [
  "Metal & Weldments",
  "Fasteners",
  "Electrical",
  "Electronic",
  "Hardware",
  "Hoses",
  "Gaskets",
  "Insulation",
  "Consumables",
  "Custom Fabricated (non metal)",
];

export const PART_BUYER_OPTIONS = [
  "CM",
  "EP",
  "JT",
  "MC",
  "MF",
  "OM",
  "RS",
  "TM",
  "TS",
  "VB",
];

export function getSectionSequenceInfo(
  catalogue: CatalogueItem[],
  sectionCode: string
): { latestNumber: string | null; latestPartNumber: string | null; nextSequence: string } {
  const cleanSection = sectionCode.trim().padStart(3, "0");
  const pattern = new RegExp(`^M-${cleanSection}-(\\d{4})(?:-[A-Z0-9]+)?$`, "i");
  let maxSeq = 0;
  let latestPartNumber: string | null = null;

  for (const item of catalogue) {
    const match = item.partNumber.trim().match(pattern);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > maxSeq) {
        maxSeq = num;
        latestPartNumber = item.partNumber.trim();
      }
    }
  }

  const nextNum = Math.min(9999, maxSeq + 1);
  return {
    latestNumber: maxSeq > 0 ? String(maxSeq).padStart(4, "0") : null,
    latestPartNumber,
    nextSequence: String(nextNum).padStart(4, "0"),
  };
}

export function formatCadPartNumber(
  sectionCode: string,
  sequenceDigits: string,
  suffix: string
): string {
  const sec = sectionCode.trim().padStart(3, "0");
  const seq = sequenceDigits.trim().replace(/\D/g, "").slice(0, 4).padStart(4, "0");
  return `M-${sec}-${seq}${suffix}`;
}

export const SAMPLE_QA_REPORTS = [
  "Incoming inspection test plan — Château 8201",
  "First-article inspection — Water tanks",
  "Pressure-test report — Air tank",
];

export const SAMPLE_RACK_CAPACITIES: Record<string, number> = {
  "Rack 1": 2,
  "Rack 2": 2,
  "Rack 6": 2,
};

export function isStored(status: TrackingRecord["status"]): boolean {
  return status === "Stored" || status.endsWith("-Storage");
}

export function suggestedRoute(contents: ContentEntry[]): "P22" | "P77" | null {
  const routes = contents.map(({ partNumber }) => {
    const number = partNumber?.trim().toUpperCase();
    if (number?.endsWith("-URR")) return "P77";
    if (number?.endsWith("-U")) return "P22";
    return null;
  });
  const first = routes[0];
  return first && routes.every((route) => route === first) ? first : null;
}

export function rackOccupancy(records: TrackingRecord[], rack: string, excludeId?: string): number {
  return records.filter((record) => record.id !== excludeId && isStored(record.status) && record.storage?.rack === rack).length;
}

export function rackIsFull(records: TrackingRecord[], address: Partial<StorageAddress>, excludeId?: string): boolean {
  if (!address.rack || address.space !== "Inside") return false;
  const capacity = SAMPLE_RACK_CAPACITIES[address.rack];
  return capacity !== undefined && rackOccupancy(records, address.rack, excludeId) >= capacity;
}

export function reportColumns(records: TrackingRecord[]) {
  const count = (...statuses: TrackingRecord["status"][]) => records.filter((r) => statuses.includes(r.status)).length;
  return [
    { label: "Total Parts", count: records.length },
    { label: "Pending Parts", count: count("Pending") },
    { label: "Stored", count: records.filter((r) => isStored(r.status)).length },
    { label: "P22", count: count("P22", "At CAD Workshop", "P22-Storage") },
    { label: "P77", count: count("P77", "At Supplier", "P77-Storage") },
    { label: "Late", count: records.filter((r) => isRecordLate(r)).length },
    { label: "Reinstalled Parts", count: count("Reinstalled") },
    { label: "Salvage", count: count("Salvage", "Salvage-Storage") },
    { label: "Trash", count: count("Trash", "Trash-Storage") },
  ];
}
