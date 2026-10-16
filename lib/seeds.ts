import {
  CarName,
  CarNumber,
  CatalogueItem,
  ContentEntry,
  MainLocation,
  OriginSelection,
  RecordStatus,
  StorageAddress,
  TrackingRecord,
} from "./types";

export const PROJECT_NAME = "Sleeper";

export const CARS_BY_MODEL: Record<CarName, CarNumber[]> = {
  CHATEAU: ["8201", "8208"],
  MANOR: ["8301", "8303"],
};

export interface OriginNode {
  mainLocation: MainLocation;
  token: string;
  subLocations: string[];
  level3BySubLocation?: Record<string, string[]>;
}

export const ORIGIN_TREE: OriginNode[] = [
  {
    mainLocation: "Water Tank",
    token: "WT-A",
    subLocations: ["A-end", "B-end", "Casing"],
  },
  {
    mainLocation: "Bedroom A",
    token: "BR-A",
    subLocations: ["Upper bed", "Lower bed", "Toilet"],
  },
  {
    mainLocation: "Double Berth 1",
    token: "DB-1",
    subLocations: ["Upper bed", "Lower bed"],
    level3BySubLocation: {
      "Upper bed": ["A-end", "B-end"],
      "Lower bed": ["A-end", "B-end"],
    },
  },
  {
    mainLocation: "Roomette 1",
    token: "RO-1",
    subLocations: ["Toilet", "Storage"],
  },
  {
    mainLocation: "Roomette 2",
    token: "RO-2",
    subLocations: ["Toilet", "Storage"],
  },
  {
    mainLocation: "Roomette 7",
    token: "RO-7",
    subLocations: ["Toilet", "Storage"],
  },
  {
    mainLocation: "Battery Box",
    token: "BB-A",
    subLocations: ["A-end", "B-end"],
  },
];

export const MAIN_LOCATION_TOKENS: Record<MainLocation, string> = {
  "Water Tank": "WT-A",
  "Bedroom A": "BR-A",
  "Double Berth 1": "DB-1",
  "Roomette 1": "RO-1",
  "Roomette 2": "RO-2",
  "Roomette 7": "RO-7",
  "Battery Box": "BB-A",
};

export const CATALOGUE_ITEMS: CatalogueItem[] = [
  {
    key: "P01",
    partNumber: "M-380-2349-U",
    description: "Filling piping lower casing, A-end, right side",
    fullDescription:
      "Filling piping lower casing, A-end, right side, HEP1, 42.5 × 11 in with drain hole (Used).",
    cars: ["8201"],
  },
  {
    key: "P02",
    partNumber: "M-380-2353-U",
    description: "Filling piping upper casing rectangular plate, A-end, left side",
    fullDescription:
      "Filling piping upper casing rectangular plate, A-end, left side",
    cars: ["8201"],
  },
  {
    key: "P03",
    partNumber: "M-380-2359-U",
    description: "Water tank casing front cap, A-end",
    fullDescription: "Water tank casing front cap, A-end, 26 in diameter (Used).",
    cars: ["8201"],
  },
  {
    key: "P04",
    partNumber: "M-380-2350-U",
    description: "Filling piping upper casing, A-end, left side",
    fullDescription: "Filling piping upper casing, A-end, left side",
    cars: ["8201"],
  },
  {
    key: "P05",
    partNumber: "M-380-2377-U",
    description: "Water tank casing end-cap receiver plate, B-end",
    fullDescription: "Water tank casing end-cap receiver plate, B-end",
    cars: ["8201"],
  },
  {
    key: "P06",
    partNumber: "M-380-2367-U",
    description: "Water tank casing, Tank 2, 139 inches long",
    fullDescription: "Water tank casing, Tank 2, 139 inches long",
    cars: ["8201"],
  },
  {
    key: "P07",
    partNumber: "M-130-0409",
    description: "Brake application valve, E-3",
    fullDescription: "Brake application valve, E-3",
    cars: ["8201", "8208", "8301", "8303"],
  },
  {
    key: "P08",
    partNumber: "M-130-0410",
    description: "Emergency brake conductor valve, B-3-B",
    fullDescription: "Emergency brake conductor valve, B-3-B",
    cars: ["8201", "8208", "8301", "8303"],
  },
  {
    key: "P09",
    partNumber: "M-130-0383",
    description: "Brake-system supply tank, HEP 1",
    fullDescription: "Brake-system supply tank, HEP 1",
    cars: ["8201", "8208", "8301", "8303"],
  },
  {
    key: "P10",
    partNumber: "M-380-0710",
    description: "Air tank for water raising",
    fullDescription: "Air tank for water raising",
    cars: ["8201", "8208", "8301", "8303"],
  },
  {
    key: "P11",
    partNumber: "M-490-0896",
    description: "Battery charger, Schaefer",
    fullDescription: "Battery charger, Schaefer",
    cars: ["8201", "8208", "8301", "8303"],
  },
  {
    key: "P12",
    partNumber: "M-220-0457-RR",
    description: "Roomette right armrest cushion, Manor",
    fullDescription: "Roomette right armrest cushion, Manor",
    cars: ["8301", "8303"],
  },
];

export const CATALOGUE_BY_KEY: Record<string, CatalogueItem> = Object.fromEntries(
  CATALOGUE_ITEMS.map((item) => [item.key, item])
);

export const STORAGE_ADDRESSES: StorageAddress[] = [
  {
    key: "L01",
    building: "Building A",
    space: "Inside",
    gridRowOrContainer: "A",
    gridColumn: "7",
    rack: "Rack 1",
    rackColumn: "Column A",
    rackLevel: "Level 0",
  },
  {
    key: "L02",
    building: "Building A",
    space: "Inside",
    gridRowOrContainer: "A",
    gridColumn: "7",
    rack: "Rack 1",
    rackColumn: "Column A",
    rackLevel: "Level 1",
  },
  {
    key: "L03",
    building: "Building A",
    space: "Inside",
    gridRowOrContainer: "A",
    gridColumn: "7",
    rack: "Rack 1",
    rackColumn: "Column A",
    rackLevel: "Level 2",
  },
  {
    key: "L04",
    building: "Building A",
    space: "Inside",
    gridRowOrContainer: "A",
    gridColumn: "7",
    rack: "Rack 2",
    rackColumn: "Column A",
    rackLevel: "Level 0",
  },
  {
    key: "L05",
    building: "Building A",
    space: "Inside",
    gridRowOrContainer: "B",
    gridColumn: "7",
    rack: "Rack 6",
    rackColumn: "Column A",
    rackLevel: "Level 0",
  },
  {
    key: "L06",
    building: "Building A",
    space: "Outside",
    gridRowOrContainer: "A",
    gridColumn: "1",
  },
  {
    key: "L07",
    building: "Building A",
    space: "Container",
    gridRowOrContainer: "Container 1",
  },
  {
    key: "L08",
    building: "Building A",
    space: "Container",
    gridRowOrContainer: "Container 2",
  },
];

export const STORAGE_BY_KEY: Record<string, StorageAddress> = Object.fromEntries(
  STORAGE_ADDRESSES.map((addr) => [addr.key!, addr])
);

export const SUPPLIER_SUGGESTIONS = [
  "Demo External Workshop",
  "Demo Cleaning Service",
];

export const RESPONSIBLE_SUGGESTIONS = ["Marc", "Léa"];

export const INTERNAL_WORKSHOP_SUGGESTION = "P22";

export const ALL_STATUSES: RecordStatus[] = [
  "Pending",
  "Stored",
  "P22",
  "P77",
  "At CAD Workshop",
  "At Supplier",
  "Salvage",
  "Trash",
  "Reinstalled",
];

export function statusDisplayLabel(status: RecordStatus): string {
  switch (status) {
    case "Pending":
      return "Pending validation";
    case "At Supplier":
      return "At supplier";
    case "At CAD Workshop":
      return "At CAD workshop";
    default:
      return status;
  }
}

export function makeCatalogueContent(key: string): ContentEntry {
  const item = CATALOGUE_BY_KEY[key];
  if (!item) {
    throw new Error(`Unknown catalogue key: ${key}`);
  }
  return {
    id: `cat-${key}`,
    kind: "catalogue",
    catalogueKey: item.key,
    partNumber: item.partNumber,
    description: item.description,
    fullDescription: item.fullDescription,
  };
}

export function makeManualContent(description: string, index = 1): ContentEntry {
  const trimmed = description.trim();
  return {
    id: `man-${index}-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    kind: "manual",
    description: trimmed,
    fullDescription: trimmed,
  };
}

export function addDaysISO(baseISO: string, offsetDays: number): string {
  const [y, m, d] = baseISO.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + offsetDays);
  return dt.toISOString().slice(0, 10);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDisplayDate(isoDate?: string): string {
  if (!isoDate) return "—";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const [y, m, d] = parts;
  const monthName = MONTHS_SHORT[m - 1] ?? "";
  return `${d} ${monthName} ${y}`;
}

export function formatShortDate(isoDate?: string): string {
  if (!isoDate) return "—";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  const [, m, d] = parts;
  const monthName = MONTHS_SHORT[m - 1] ?? "";
  return `${d} ${monthName}`;
}

export function formatOriginLocationOnly(origin: {
  mainLocation: string;
  subLocation?: string;
  level3?: string;
}): string {
  const segments = [origin.mainLocation];
  if (origin.subLocation && origin.subLocation !== "Not specified") {
    segments.push(origin.subLocation);
  }
  if (origin.level3 && origin.level3 !== "Not specified") {
    segments.push(origin.level3);
  }
  return segments.filter(Boolean).join(" / ");
}

export function formatOriginSummary(origin: OriginSelection | TrackingRecord["origin"]): string {
  const carPart = [origin.carName, origin.carNumber].filter(Boolean).join(" ");
  const locPart = formatOriginLocationOnly(origin);
  if (carPart && locPart) return `${carPart} · ${locPart}`;
  return carPart || locPart || "Origin not selected";
}

export function formatStorageAddress(address?: Partial<StorageAddress>): string {
  if (!address || !address.building || !address.space) return "No storage location recorded";
  if (address.space === "Container") {
    return [address.building, address.space, address.gridRowOrContainer]
      .filter(Boolean)
      .join(" / ");
  }
  const gridSeg =
    address.gridRowOrContainer && address.gridColumn
      ? `${address.gridRowOrContainer}–${address.gridColumn}`
      : address.gridRowOrContainer || "";
  if (!address.rack) {
    return [address.building, address.space, gridSeg, "Floor position"]
      .filter(Boolean)
      .join(" / ");
  }
  return [
    address.building,
    address.space,
    gridSeg,
    address.rack,
    address.rackColumn,
    address.rackLevel,
  ]
    .filter(Boolean)
    .join(" / ");
}

export function matchSeedStorageAddress(
  partial?: Partial<StorageAddress>
): StorageAddress | undefined {
  if (!partial || !partial.building || !partial.space || !partial.gridRowOrContainer) {
    return undefined;
  }
  return STORAGE_ADDRESSES.find(
    (s) =>
      s.building === partial.building &&
      s.space === partial.space &&
      s.gridRowOrContainer === partial.gridRowOrContainer &&
      (s.gridColumn ?? "") === (partial.gridColumn ?? "") &&
      (s.rack ?? "") === (partial.rack ?? "") &&
      (s.rackColumn ?? "") === (partial.rackColumn ?? "") &&
      (s.rackLevel ?? "") === (partial.rackLevel ?? "")
  );
}

export function isRepairStatus(status: RecordStatus): boolean {
  return (
    status === "P22" ||
    status === "P77" ||
    status === "At CAD Workshop" ||
    status === "At Supplier"
  );
}

export function getDaysLate(record: TrackingRecord, todayISO = getTodayISO()): number {
  if (!isRepairStatus(record.status)) return 0;
  const expected = record.repair?.expectedReturnDate;
  if (!expected) return 0;
  const [ty, tm, td] = todayISO.split("-").map(Number);
  const [ey, em, ed] = expected.split("-").map(Number);
  const tMs = Date.UTC(ty, tm - 1, td);
  const eMs = Date.UTC(ey, em - 1, ed);
  const diffDays = Math.floor((tMs - eMs) / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

export function isRecordLate(record: TrackingRecord, todayISO = getTodayISO()): boolean {
  return getDaysLate(record, todayISO) > 0;
}

export function buildSeedRecords(seedDateISO: string): TrackingRecord[] {
  const tMinus1 = addDaysISO(seedDateISO, -1);
  const tMinus3 = addDaysISO(seedDateISO, -3);
  const tMinus8 = addDaysISO(seedDateISO, -8);
  const tMinus10 = addDaysISO(seedDateISO, -10);
  const tPlus2 = addDaysISO(seedDateISO, 2);

  return [
    {
      id: "R01",
      code: "C-8201-WT-A-024",
      type: "individual",
      origin: {
        carName: "CHATEAU",
        carNumber: "8201",
        mainLocation: "Water Tank",
        subLocation: "Casing",
        level3: "",
      },
      contents: [makeCatalogueContent("P01")],
      status: "Pending",
      createdAt: tMinus1,
      createdBy: "Marc",
      updatedAt: tMinus1,
      updatedSortOrder: 120,
      updatedBy: "Marc",
    },
    {
      id: "R02",
      code: "BOX-C8201-WT-A-022",
      type: "box",
      origin: {
        carName: "CHATEAU",
        carNumber: "8201",
        mainLocation: "Water Tank",
        subLocation: "Casing",
        level3: "",
      },
      contents: [makeCatalogueContent("P02"), makeCatalogueContent("P03")],
      status: "Pending",
      createdAt: tMinus1,
      createdBy: "Marc",
      updatedAt: tMinus1,
      updatedSortOrder: 119,
      updatedBy: "Marc",
    },
    {
      id: "R12",
      code: "M-8303-RO-7-033",
      type: "individual",
      origin: {
        carName: "MANOR",
        carNumber: "8303",
        mainLocation: "Roomette 7",
        subLocation: "Storage",
        level3: "",
      },
      contents: [makeCatalogueContent("P12")],
      status: "Pending",
      createdAt: tMinus1,
      createdBy: "Marc",
      updatedAt: tMinus1,
      updatedSortOrder: 118,
      updatedBy: "Marc",
    },
    {
      id: "R06",
      code: "C-8208-BB-A-027",
      type: "individual",
      origin: {
        carName: "CHATEAU",
        carNumber: "8208",
        mainLocation: "Battery Box",
        subLocation: "A-end",
        level3: "",
      },
      contents: [makeCatalogueContent("P07")],
      status: "At CAD Workshop",
      repair: {
        environment: "internal",
        facilityName: "P22",
        description: "Clean and inspect",
        responsiblePerson: "Marc",
        sentDate: tMinus1,
        expectedReturnDate: tPlus2,
      },
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus1,
      updatedSortOrder: 117,
      updatedBy: "Léa",
    },
    {
      id: "R07",
      code: "C-8201-WT-A-028",
      type: "individual",
      origin: {
        carName: "CHATEAU",
        carNumber: "8201",
        mainLocation: "Water Tank",
        subLocation: "Casing",
        level3: "",
      },
      contents: [makeCatalogueContent("P01")],
      status: "Reinstalled",
      storage: { ...STORAGE_BY_KEY["L02"] },
      reinstallation: {
        date: tMinus1,
        operator: "Léa",
      },
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus1,
      updatedSortOrder: 116,
      updatedBy: "Léa",
    },
    {
      id: "R05",
      code: "C-8201-WT-A-023",
      type: "individual",
      origin: {
        carName: "CHATEAU",
        carNumber: "8201",
        mainLocation: "Water Tank",
        subLocation: "Casing",
        level3: "",
      },
      contents: [makeCatalogueContent("P05")],
      status: "At Supplier",
      repair: {
        environment: "external",
        facilityName: "Demo External Workshop",
        description: "Cleaning",
        responsiblePerson: "Léa",
        sentDate: tMinus8,
        expectedReturnDate: tMinus3,
      },
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus8,
      updatedSortOrder: 115,
      updatedBy: "Léa",
    },
    {
      id: "R03",
      code: "C-8201-WT-A-025",
      type: "individual",
      origin: {
        carName: "CHATEAU",
        carNumber: "8201",
        mainLocation: "Water Tank",
        subLocation: "Casing",
        level3: "",
      },
      contents: [makeCatalogueContent("P04")],
      status: "Stored",
      storage: { ...STORAGE_BY_KEY["L01"] },
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus10,
      updatedSortOrder: 114,
      updatedBy: "Léa",
    },
    {
      id: "R04",
      code: "BOX-C8201-WT-A-026",
      type: "box",
      origin: {
        carName: "CHATEAU",
        carNumber: "8201",
        mainLocation: "Water Tank",
        subLocation: "Casing",
        level3: "",
      },
      contents: [makeCatalogueContent("P02"), makeCatalogueContent("P03")],
      status: "Stored",
      storage: { ...STORAGE_BY_KEY["L04"] },
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus10,
      updatedSortOrder: 113,
      updatedBy: "Léa",
    },
    {
      id: "R08",
      code: "M-8301-RO-1-029",
      type: "individual",
      origin: {
        carName: "MANOR",
        carNumber: "8301",
        mainLocation: "Roomette 1",
        subLocation: "Storage",
        level3: "",
      },
      contents: [makeCatalogueContent("P12")],
      status: "Salvage",
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus10,
      updatedSortOrder: 112,
      updatedBy: "Léa",
    },
    {
      id: "R09",
      code: "BOX-M8303-RO-2-030",
      type: "box",
      origin: {
        carName: "MANOR",
        carNumber: "8303",
        mainLocation: "Roomette 2",
        subLocation: "Storage",
        level3: "",
      },
      contents: [
        makeCatalogueContent("P12"),
        makeManualContent("Damaged roomette trim", 1),
      ],
      status: "Trash",
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus10,
      updatedSortOrder: 111,
      updatedBy: "Léa",
    },
    {
      id: "R10",
      code: "C-8208-WT-A-031",
      type: "individual",
      origin: {
        carName: "CHATEAU",
        carNumber: "8208",
        mainLocation: "Water Tank",
        subLocation: "A-end",
        level3: "",
      },
      contents: [makeCatalogueContent("P10")],
      status: "P77",
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus10,
      updatedSortOrder: 110,
      updatedBy: "Léa",
    },
    {
      id: "R11",
      code: "M-8301-BB-A-032",
      type: "individual",
      origin: {
        carName: "MANOR",
        carNumber: "8301",
        mainLocation: "Battery Box",
        subLocation: "B-end",
        level3: "",
      },
      contents: [makeCatalogueContent("P08")],
      status: "P22",
      createdAt: tMinus10,
      createdBy: "Marc",
      updatedAt: tMinus10,
      updatedSortOrder: 109,
      updatedBy: "Léa",
    },
  ];
}

export function generateTrackingCode(
  recordType: "individual" | "box",
  carName: CarName,
  carNumber: CarNumber,
  mainLocation: MainLocation,
  suffixNumber: number
): string {
  const initial = carName[0]; // C or M
  const token = MAIN_LOCATION_TOKENS[mainLocation] ?? "WT-A";
  const seqStr = String(suffixNumber).padStart(3, "0");
  if (recordType === "box") {
    return `BOX-${initial}${carNumber}-${token}-${seqStr}`;
  }
  return `${initial}-${carNumber}-${token}-${seqStr}`;
}

export function getNextAvailableSuffix(
  records: TrackingRecord[],
  startingSequence: number
): number {
  const usedSuffixes = new Set<number>();
  for (const r of records) {
    const match = r.code.match(/-(\d+)$/);
    if (match) {
      usedSuffixes.add( parseInt(match[1], 10) );
    }
  }
  let candidate = Math.max(101, startingSequence);
  while (usedSuffixes.has(candidate)) {
    candidate += 1;
  }
  return candidate;
}

export interface SearchMatchResult {
  record: TrackingRecord;
  matchedContentEntry?: ContentEntry;
}

export function searchAndFilterRecords(
  records: TrackingRecord[],
  options: {
    query?: string;
    carName?: string;
    carNumber?: string;
    type?: "all" | "individual" | "box";
    status?: string;
  }
): SearchMatchResult[] {
  const q = (options.query ?? "").trim().toLowerCase();

  return records
    .filter((r) => {
      if (options.carName && options.carName !== "all" && r.origin.carName !== options.carName) {
        return false;
      }
      if (
        options.carNumber &&
        options.carNumber !== "all" &&
        r.origin.carNumber !== options.carNumber
      ) {
        return false;
      }
      if (options.type && options.type !== "all" && r.type !== options.type) {
        return false;
      }
      if (options.status && options.status !== "all" && r.status !== options.status) {
        return false;
      }
      return true;
    })
    .map((record): SearchMatchResult | null => {
      if (!q) {
        return { record };
      }
      const codeMatch = record.code.toLowerCase().includes(q);
      const carMatch =
        record.origin.carName.toLowerCase().includes(q) ||
        record.origin.carNumber.toLowerCase().includes(q) ||
        `${record.origin.carName} ${record.origin.carNumber}`.toLowerCase().includes(q);

      const matchedEntry = record.contents.find(
        (c) =>
          (c.partNumber && c.partNumber.toLowerCase().includes(q)) ||
          c.description.toLowerCase().includes(q) ||
          (c.fullDescription && c.fullDescription.toLowerCase().includes(q))
      );

      if (codeMatch || carMatch || matchedEntry) {
        return {
          record,
          matchedContentEntry: matchedEntry,
        };
      }
      return null;
    })
    .filter((item): item is SearchMatchResult => item !== null)
    .sort((a, b) => {
      if (b.record.updatedSortOrder !== a.record.updatedSortOrder) {
        return b.record.updatedSortOrder - a.record.updatedSortOrder;
      }
      return a.record.id.localeCompare(b.record.id);
    });
}

// Compact portable snapshot encoding for QR / shared links (Section 8 & 14)
interface CompactSnapshot {
  v: 1;
  i: string; // id
  c: string; // code
  t: "i" | "b"; // type
  o: [CarName, CarNumber, MainLocation, string, string]; // origin tuple
  k: Array<{ k?: string; m?: string }>; // contents: catalogue key or manual description
  s: RecordStatus;
  l?: string | StorageAddress; // storage key L01..L08 or full object
  r?: [
    "i" | "e",
    string,
    string,
    string,
    string,
    string
  ]; // repair tuple
  ri?: [string, string]; // reinstallation [date, operator]
  ca: string;
  cb: string;
  ua: string;
  ub: string;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  const binary = atob(b64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeRecordSnapshot(record: TrackingRecord): string {
  const matchedStorage = record.storage
    ? matchSeedStorageAddress(record.storage)
    : undefined;

  const snap: CompactSnapshot = {
    v: 1,
    i: record.id,
    c: record.code,
    t: record.type === "box" ? "b" : "i",
    o: [
      record.origin.carName,
      record.origin.carNumber,
      record.origin.mainLocation,
      record.origin.subLocation || "",
      record.origin.level3 || "",
    ],
    k: record.contents.map((entry) =>
      entry.kind === "catalogue" && entry.catalogueKey
        ? { k: entry.catalogueKey }
        : { m: entry.description }
    ),
    s: record.status,
    l: matchedStorage?.key ? matchedStorage.key : record.storage,
    r: record.repair
      ? [
          record.repair.environment === "internal" ? "i" : "e",
          record.repair.facilityName,
          record.repair.description,
          record.repair.responsiblePerson,
          record.repair.sentDate,
          record.repair.expectedReturnDate,
        ]
      : undefined,
    ri: record.reinstallation
      ? [record.reinstallation.date, record.reinstallation.operator]
      : undefined,
    ca: record.createdAt,
    cb: record.createdBy,
    ua: record.updatedAt,
    ub: record.updatedBy,
  };

  return toBase64Url(JSON.stringify(snap));
}

export function decodeRecordSnapshot(encoded: string): TrackingRecord | null {
  try {
    if (!encoded || typeof encoded !== "string") return null;
    const raw = fromBase64Url(encoded.trim());
    const snap = JSON.parse(raw) as CompactSnapshot;
    if (!snap || snap.v !== 1 || !snap.i || !snap.c || !Array.isArray(snap.o) || !Array.isArray(snap.k)) {
      return null;
    }
    const [carName, carNumber, mainLocation, subLocation, level3] = snap.o;
    if (!carName || !carNumber || !mainLocation) return null;

    const contents: ContentEntry[] = snap.k.map((item, idx) => {
      if (item.k && CATALOGUE_BY_KEY[item.k]) {
        return makeCatalogueContent(item.k);
      }
      if (typeof item.m === "string" && item.m.trim()) {
        return makeManualContent(item.m, idx + 1);
      }
      throw new Error("Invalid content entry in snapshot");
    });

    if (contents.length === 0) return null;

    let storage: StorageAddress | undefined;
    if (typeof snap.l === "string" && STORAGE_BY_KEY[snap.l]) {
      storage = { ...STORAGE_BY_KEY[snap.l] };
    } else if (snap.l && typeof snap.l === "object") {
      storage = snap.l;
    }

    const repair = snap.r
      ? {
          environment: (snap.r[0] === "i" ? "internal" : "external") as
            | "internal"
            | "external",
          facilityName: snap.r[1] ?? "",
          description: snap.r[2] ?? "",
          responsiblePerson: snap.r[3] ?? "",
          sentDate: snap.r[4] ?? "",
          expectedReturnDate: snap.r[5] ?? "",
        }
      : undefined;

    const reinstallation = snap.ri
      ? {
          date: snap.ri[0],
          operator: snap.ri[1],
        }
      : undefined;

    return {
      id: snap.i,
      code: snap.c,
      type: snap.t === "b" ? "box" : "individual",
      origin: {
        carName,
        carNumber,
        mainLocation,
        subLocation: subLocation ?? "",
        level3: level3 ?? "",
      },
      contents,
      status: snap.s,
      storage,
      repair,
      reinstallation,
      createdAt: snap.ca || getTodayISO(),
      createdBy: snap.cb || "Demo operator",
      updatedAt: snap.ua || getTodayISO(),
      updatedSortOrder: Date.now(),
      updatedBy: snap.ub || "Demo operator",
      isSharedCopy: true,
    };
  } catch {
    return null;
  }
}

export const QR_MAX_PORTABLE_URL_LENGTH = 950;
