export type CarName = "CHATEAU" | "MANOR";

export type CarNumber = string;
export type DemoRole = "Operator" | "Reviewer";

export type MainLocation =
  | "Water Tank"
  | "Water Tank Casing"
  | "Bedroom A"
  | "Bedroom B"
  | "Double Berth 1"
  | "Roomette 1"
  | "Roomette 2"
  | "Roomette 7"
  | "Women's Washroom"
  | "Electrical Locker"
  | "Battery Box"
  | "HVAC Overhead Unit"
  | "Retention Tank"
  | "Sewage Piping Covers";

export type RecordType = "individual" | "box";

export type RecordStatus =
  | "Pending"
  | "Stored"
  | "P22-Storage"
  | "P77-Storage"
  | "Salvage-Storage"
  | "Trash-Storage"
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
  motherId?: string;
  childId?: string;
}

export interface CatalogueItem {
  key: string; // stable catalogue key, never shown to operator
  partNumber: string;
  description: string;
  fullDescription: string;
  cars: CarNumber[];
  isCustom?: boolean;
  sectionCode?: string;
  suffix?: string;
  uom?: string;
  buyer?: string;
  classification?: string;
  dnbType?: string;
  createdBy?: string;
  createdAt?: string;
  verifiedBy?: string;
  verifiedAt?: string;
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
  id: string; // seeded ID or uuid for newly created records
  code: string; // e.g. C-8201-WT-A-024
  type: RecordType;
  origin: {
    carName: CarName;
    carNumber: CarNumber;
    mainLocation: MainLocation;
    subLocation: string;
    level3: string;
    motherId?: string;
    childId?: string;
  };
  contents: ContentEntry[];
  status: RecordStatus;
  qaReportName?: string;
  identificationPhoto?: string;
  validationNote?: string;
  validationPhoto?: string; // resized image data URL, kept on this device
  storage?: StorageAddress; // active for Stored / route-Storage, otherwise last recorded storage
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
  stage: "type" | "list" | "origin" | "picker" | "qa" | "review";
  isList?: boolean;
  qaReportName?: string;
  identificationPhoto?: string;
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
  qaReportName?: string;
  validationNote?: string;
  validationPhoto?: string;
  destination?: RouteDestination;
  storeFirst?: boolean; // false = No, proceed directly; true = Yes, store first
  storage?: Partial<StorageAddress>;
  repair?: Partial<RepairDetails>;
  fromUpdateChangeDestination?: boolean;
  fromCompleteRepair?: boolean;
}

export type ActiveDraft = NewEntryDraft | RoutingDraft;
