export type CarName = "CHATEAU" | "MANOR";

export type CarNumber = "8201" | "8208" | "8301" | "8303";

export type MainLocation =
  | "Water Tank"
  | "Bedroom A"
  | "Double Berth 1"
  | "Roomette 1"
  | "Roomette 2"
  | "Roomette 7"
  | "Battery Box";

export type RecordType = "individual" | "box";

export type RecordStatus =
  | "Pending"
  | "Stored"
  | "P22"
  | "P77"
  | "At CAD Workshop"
  | "At Supplier"
  | "Salvage"
  | "Trash"
  | "Reinstalled";

export type RouteDestination = "P22" | "P77" | "Salvage" | "Trash" | "Storage";

export interface OriginSelection {
  carName: CarName | "";
  carNumber: CarNumber | "";
  mainLocation: MainLocation | "";
  subLocation: string; // "" means Not specified
  level3: string; // "" means Not specified
}

export interface CatalogueItem {
  key: string; // P01..P12 (internal seed key, never shown to operator)
  partNumber: string;
  description: string;
  fullDescription: string;
  cars: CarNumber[];
}

export interface ContentEntry {
  id: string;
  kind: "catalogue" | "manual";
  catalogueKey?: string;
  partNumber?: string;
  description: string;
  fullDescription?: string;
}

export interface StorageAddress {
  key?: string; // L01..L08
  building: string;
  space: "Inside" | "Outside" | "Container";
  gridRowOrContainer: string; // e.g. "A", "B", "Container 1", "Container 2"
  gridColumn?: string; // e.g. "7", "1"
  rack?: string; // e.g. "Rack 1", "Rack 2", "Rack 6"
  rackColumn?: string; // e.g. "Column A"
  rackLevel?: string; // e.g. "Level 0", "Level 1", "Level 2"
}

export interface RepairDetails {
  environment: "internal" | "external"; // internal = At CAD, external = Outside of CAD
  facilityName: string; // Supplier name or CAD workshop (e.g. P22)
  description: string;
  responsiblePerson: string;
  sentDate: string; // YYYY-MM-DD
  expectedReturnDate: string; // YYYY-MM-DD
}

export interface ReinstallationDetails {
  date: string; // YYYY-MM-DD
  operator: string;
}

export interface TrackingRecord {
  id: string; // R01..R12 or uuid for newly created records
  code: string; // e.g. C-8201-WT-A-024
  type: RecordType;
  origin: {
    carName: CarName;
    carNumber: CarNumber;
    mainLocation: MainLocation;
    subLocation: string;
    level3: string;
  };
  contents: ContentEntry[];
  status: RecordStatus;
  storage?: StorageAddress; // active if status === "Stored", otherwise last recorded storage
  repair?: RepairDetails; // active if status in repair, otherwise last recorded repair
  reinstallation?: ReinstallationDetails;
  createdAt: string; // YYYY-MM-DD
  createdBy: string;
  updatedAt: string; // YYYY-MM-DD
  updatedSortOrder: number; // deterministic sort order
  updatedBy: string;
  locallyModified?: boolean;
  isSharedCopy?: boolean;
}

export interface NewEntryDraft {
  kind: "new-entry";
  recordType: RecordType;
  stage: "type" | "origin" | "picker" | "review";
  origin: OriginSelection;
  contents: ContentEntry[];
  searchQuery?: string;
  pendingCode?: string;
  pendingId?: string;
}

export interface RoutingDraft {
  kind: "routing";
  recordId: string;
  stage: "check" | "destination" | "storage" | "repair" | "confirm";
  correctedContents?: ContentEntry[];
  destination?: RouteDestination;
  storeFirst?: boolean; // false = No, proceed directly; true = Yes, store first
  storage?: Partial<StorageAddress>;
  repair?: Partial<RepairDetails>;
  fromUpdateChangeDestination?: boolean;
  fromCompleteRepair?: boolean;
}

export type ActiveDraft = NewEntryDraft | RoutingDraft;
