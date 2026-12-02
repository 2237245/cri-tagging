"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActiveDraft,
  CarName,
  CarNumber,
  CatalogueItem,
  DemoRole,
  MainLocation,
  NewEntryDraft,
  OriginSelection,
  RepairDetails,
  RoutingDraft,
  StorageAddress,
  TrackingRecord,
} from "./types";
import {
  buildSeedRecords,
  CATALOGUE_BY_KEY,
  CATALOGUE_ITEMS,
  generateTrackingCode,
  getNextAvailableSuffix,
  getTodayISO,
  matchSeedStorageAddress,
} from "./seeds";

import { rackIsFull } from "./workflow";

const STORAGE_KEY = "cri_tagging_demo_state_v1";

interface PersistedState {
  role: DemoRole | null;
  seedRevision?: number;
  seedDateISO: string;
  records: TrackingRecord[];
  customParts?: CatalogueItem[];
  activeDraft: ActiveDraft | null;
  nextSequence: number;
  lastUsedOrigin: OriginSelection | null;
  lastUsedStorage: StorageAddress | null;
}

export interface CreatePartNumberInput {
  partNumber: string;
  description: string;
  fullDescription?: string;
  cars: CarNumber[];
  sectionCode: string;
  suffix: string;
  uom: string;
  buyer: string;
  classification: string;
  dnbType: string;
}

export interface CommitBomInput {
  carName: CarName;
  carNumber: CarNumber;
  mainLocation: MainLocation;
  motherId: string;
  items: Array<{
    partNumber: string;
    description: string;
    subLocation?: string;
    childId?: string;
  }>;
}

interface FlashBanner {
  id: number;
  text: string;
  tone?: "success" | "info";
}

interface DemoStoreContextValue {
  hydrated: boolean;
  role: DemoRole | null;
  canReview: boolean;
  signIn: (role: DemoRole) => void;
  logOut: () => void;
  persistenceError: boolean;
  seedDateISO: string;
  records: TrackingRecord[];
  catalogueItems: CatalogueItem[];
  customParts: CatalogueItem[];
  createCataloguePart: (input: CreatePartNumberInput) => CatalogueItem | null;
  verifyCataloguePart: (key: string) => void;
  activeDraft: ActiveDraft | null;
  lastUsedOrigin: OriginSelection | null;
  lastUsedStorage: StorageAddress | null;
  flash: FlashBanner | null;
  setFlashMessage: (text: string, tone?: "success" | "info") => void;
  clearFlashMessage: () => void;
  getRecordById: (id: string) => TrackingRecord | undefined;
  getRecordByCode: (code: string) => TrackingRecord | undefined;
  // Draft helpers
  getInitialOriginForNewEntry: () => OriginSelection;
  startOrUpdateNewEntryDraft: (
    updater: (prev: NewEntryDraft | null) => NewEntryDraft
  ) => void;
  startOrUpdateRoutingDraft: (
    recordId: string,
    updater: (prev: RoutingDraft | null) => RoutingDraft
  ) => void;
  discardActiveDraft: () => void;
  // Final commit actions
  commitNewEntryDraft: () => TrackingRecord[];
  commitBomEntries: (input: CommitBomInput) => TrackingRecord[];
  previewBomTrackingCodes: (
    carName: CarName,
    carNumber: CarNumber,
    mainLocation: MainLocation,
    count: number
  ) => string[];
  commitRoutingDraft: () => TrackingRecord | null;
  commitStorageEdit: (
    recordId: string,
    newAddress: StorageAddress
  ) => TrackingRecord | null;
  commitRepairEdit: (
    recordId: string,
    newRepair: RepairDetails
  ) => TrackingRecord | null;
  commitMarkReinstalled: (recordId: string) => TrackingRecord | null;
  // Shared snapshot import
  importSharedRecord: (
    snapshot: TrackingRecord,
    forceReplaceLocal?: boolean
  ) => {
    status: "imported" | "conflict";
    record: TrackingRecord;
  };
  // Reset demo
  resetDemoData: () => void;
}

const DemoStoreContext = createContext<DemoStoreContextValue | null>(null);

function createFreshState(): PersistedState {
  const seedDateISO = getTodayISO();
  return {
    seedDateISO,
    role: null,
    seedRevision: 2,
    records: buildSeedRecords(seedDateISO),
    customParts: [],
    activeDraft: null,
    nextSequence: 101,
    lastUsedOrigin: null,
    lastUsedStorage: null,
  };
}

function syncCustomPartsMap(customParts?: CatalogueItem[]) {
  for (const key of Object.keys(CATALOGUE_BY_KEY)) {
    if (key.startsWith("CUS-")) {
      delete CATALOGUE_BY_KEY[key];
    }
  }
  for (const part of customParts ?? []) {
    CATALOGUE_BY_KEY[part.key] = part;
  }
}

function saveToStorage(next: PersistedState) {
  if (typeof window === "undefined") return true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => createFreshState());
  const stateRef = useRef<PersistedState>(state);
  const [persistenceError, setPersistenceError] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [flash, setFlash] = useState<FlashBanner | null>(null);

  const applyNextState = useCallback(
    (updater: (prev: PersistedState) => PersistedState): PersistedState => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      setPersistenceError(!saveToStorage(next));
      setState(next);
      return next;
    },
    []
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed && Array.isArray(parsed.records) && parsed.seedDateISO) {
          parsed.role = parsed.role === "Operator" || parsed.role === "Reviewer" ? parsed.role : null;
          parsed.customParts = Array.isArray(parsed.customParts) ? parsed.customParts : [];
          syncCustomPartsMap(parsed.customParts);
          if (parsed.seedRevision !== 2) {
            const extra = buildSeedRecords(parsed.seedDateISO).find((r) => r.id === "R13")!;
            if (!parsed.records.some((r) => r.id === extra.id)) parsed.records.push(extra);
            parsed.seedRevision = 2;
            saveToStorage(parsed);
          }
          stateRef.current = parsed;
          setState(parsed);
        } else {
          const fresh = createFreshState();
          stateRef.current = fresh;
          saveToStorage(fresh);
          setState(fresh);
        }
      } else {
        const fresh = createFreshState();
        stateRef.current = fresh;
        saveToStorage(fresh);
        setState(fresh);
      }
    } catch {
      const fresh = createFreshState();
      stateRef.current = fresh;
      setState(fresh);
    } finally {
      setHydrated(true);
    }
  }, []);

  const setFlashMessage = useCallback(
    (text: string, tone: "success" | "info" = "success") => {
      setFlash({ id: Date.now(), text, tone });
    },
    []
  );

  const clearFlashMessage = useCallback(() => {
    setFlash(null);
  }, []);

  const getRecordById = useCallback(
    (id: string) => state.records.find((r) => r.id === id),
    [state.records]
  );

  const getRecordByCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toLowerCase();
      return state.records.find((r) => r.code.toLowerCase() === normalized);
    },
    [state.records]
  );

  const getInitialOriginForNewEntry = useCallback((): OriginSelection => {
    const last = stateRef.current.lastUsedOrigin;
    if (last) {
      return { ...last };
    }
    return {
      carName: "CHATEAU",
      carNumber: "8201",
      mainLocation: "Water Tank",
      subLocation: "Casing",
      level3: "",
    };
  }, []);

  const startOrUpdateNewEntryDraft = useCallback(
    (updater: (prev: NewEntryDraft | null) => NewEntryDraft) => {
      applyNextState((prev) => {
        const currentNewDraft =
          prev.activeDraft?.kind === "new-entry" ? prev.activeDraft : null;
        const nextDraft = updater(currentNewDraft);
        return {
          ...prev,
          activeDraft: nextDraft,
        };
      });
    },
    [applyNextState]
  );

  const startOrUpdateRoutingDraft = useCallback(
    (
      recordId: string,
      updater: (prev: RoutingDraft | null) => RoutingDraft
    ) => {
      if (!stateRef.current.role) return;
      const target = stateRef.current.records.find((r) => r.id === recordId);
      if (stateRef.current.role !== "Reviewer" && target?.status === "Pending") return;
      applyNextState((prev) => {
        const currentRoutingDraft =
          prev.activeDraft?.kind === "routing" &&
          prev.activeDraft.recordId === recordId
            ? prev.activeDraft
            : null;
        const nextDraft = updater(currentRoutingDraft);
        return {
          ...prev,
          activeDraft: nextDraft,
        };
      });
    },
    [applyNextState]
  );

  const discardActiveDraft = useCallback(() => {
    applyNextState((prev) => ({
      ...prev,
      activeDraft: null,
    }));
  }, [applyNextState]);

  const signIn = useCallback((role: DemoRole) => {
    applyNextState((prev) => ({ ...prev, role }));
  }, [applyNextState]);

  const logOut = useCallback(() => {
    applyNextState((prev) => ({ ...prev, role: null }));
    setFlash(null);
  }, [applyNextState]);

  const commitNewEntryDraft = useCallback((): TrackingRecord[] => {
    const prev = stateRef.current;
    if (!prev.role || prev.activeDraft?.kind !== "new-entry") return [];
    const draft = prev.activeDraft;
    const { carName, carNumber, mainLocation } = draft.origin;
    if (!carName || !carNumber || !mainLocation || !draft.contents.length) return [];
    const today = getTodayISO();
    const maxSort = Math.max(120, ...prev.records.map((r) => r.updatedSortOrder));
    const recordType = draft.isList ? "individual" : draft.recordType;
    const groups = draft.isList
      ? draft.contents.map((entry) => [entry]) : [draft.contents];
    const created: TrackingRecord[] = [];
    let sequence = prev.nextSequence;
    for (const contents of groups) {
      const suffix = getNextAvailableSuffix([...prev.records, ...created], sequence);
      sequence = suffix + 1;
      created.push({
        id: `REC-${crypto.randomUUID()}`,
        code: generateTrackingCode(recordType, carName, carNumber, mainLocation, suffix),
        type: recordType,
        origin: { ...draft.origin, carName, carNumber, mainLocation },
        contents: contents.map((entry) => ({ ...entry })),
        identificationPhoto: !draft.isList && recordType === "individual" ? draft.identificationPhoto : undefined,
        status: "Pending",
        createdAt: today,
        createdBy: prev.role,
        updatedAt: today,
        updatedSortOrder: maxSort + created.length + 1,
        updatedBy: prev.role,
        locallyModified: true,
      });
    }
    applyNextState((s) => ({
      ...s, records: [...created, ...s.records], activeDraft: null,
      nextSequence: sequence, lastUsedOrigin: { ...draft.origin },
    }));
    return created;
  }, [applyNextState]);

  const previewBomTrackingCodes = useCallback(
    (
      carName: CarName,
      carNumber: CarNumber,
      mainLocation: MainLocation,
      count: number
    ): string[] => {
      const prev = stateRef.current;
      const codes: string[] = [];
      const simulated: TrackingRecord[] = [...prev.records];
      let sequence = prev.nextSequence;
      for (let i = 0; i < count; i += 1) {
        const suffix = getNextAvailableSuffix(simulated, sequence);
        sequence = suffix + 1;
        const code = generateTrackingCode(
          "individual",
          carName,
          carNumber,
          mainLocation,
          suffix
        );
        codes.push(code);
        simulated.push({ code } as TrackingRecord);
      }
      return codes;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.records, state.nextSequence]
  );

  const commitBomEntries = useCallback(
    (input: CommitBomInput): TrackingRecord[] => {
      const prev = stateRef.current;
      if (!prev.role || !input.items.length) return [];
      const today = getTodayISO();
      const maxSort = Math.max(
        120,
        ...prev.records.map((r) => r.updatedSortOrder)
      );
      const created: TrackingRecord[] = [];
      let sequence = prev.nextSequence;

      input.items.forEach((item, idx) => {
        const suffix = getNextAvailableSuffix(
          [...prev.records, ...created],
          sequence
        );
        sequence = suffix + 1;
        const existingCat = CATALOGUE_ITEMS.find(
          (c) =>
            c.partNumber.trim().toUpperCase() ===
            item.partNumber.trim().toUpperCase()
        );
        const catKey =
          existingCat?.key ?? `BOMH-${item.partNumber}-${idx + 1}`;
        created.push({
          id: `REC-${crypto.randomUUID()}`,
          code: generateTrackingCode(
            "individual",
            input.carName,
            input.carNumber,
            input.mainLocation,
            suffix
          ),
          type: "individual",
          origin: {
            carName: input.carName,
            carNumber: input.carNumber,
            mainLocation: input.mainLocation,
            subLocation: item.subLocation ?? "",
            level3: "",
            motherId: input.motherId,
            childId: item.childId,
          },
          contents: [
            {
              id: `cat-${catKey}-${idx}`,
              kind: "catalogue",
              catalogueKey: catKey,
              partNumber: item.partNumber,
              description: item.description,
              fullDescription: item.description,
            },
          ],
          status: "Pending",
          createdAt: today,
          createdBy: prev.role!,
          updatedAt: today,
          updatedSortOrder: maxSort + created.length + 1,
          updatedBy: prev.role!,
          locallyModified: true,
        });
      });

      applyNextState((s) => ({
        ...s,
        records: [...created, ...s.records],
        activeDraft: null,
        nextSequence: sequence,
        lastUsedOrigin: {
          carName: input.carName,
          carNumber: input.carNumber,
          mainLocation: input.mainLocation,
          subLocation: "",
          level3: "",
          motherId: input.motherId,
        },
      }));
      return created;
    },
    [applyNextState]
  );

  const commitRoutingDraft = useCallback((): TrackingRecord | null => {
    const prev = stateRef.current;
    if (!prev.activeDraft || prev.activeDraft.kind !== "routing") {
      return null;
    }
    const draft = prev.activeDraft;
    const target = prev.records.find((r) => r.id === draft.recordId);
    if (!target || !draft.destination || !prev.role) return null;
    if (target.status === "Pending" && prev.role !== "Reviewer") return null;

    const today = getTodayISO();
    const maxSort = prev.records.reduce(
      (m, r) => Math.max(m, r.updatedSortOrder),
      120
    );

    const nextContents =
      target.status === "Pending" && draft.correctedContents
        ? draft.correctedContents.map((c) => ({ ...c }))
        : target.contents;

    let nextStatus = target.status;
    let nextStorage = target.storage;
    let nextRepair = target.repair;
    let nextLastUsedStorage = prev.lastUsedStorage;

    const isGoingToStorage =
      draft.destination === "Storage" || Boolean(draft.storeFirst);

    if (isGoingToStorage) {
      if (
        !draft.storage ||
        !draft.storage.building ||
        !draft.storage.space ||
        !draft.storage.gridRowOrContainer
      ) {
        return null;
      }
      if (rackIsFull(prev.records, draft.storage, target.id)) return null;
      const matchedSeed = matchSeedStorageAddress(draft.storage);
      const fullAddr: StorageAddress = matchedSeed
        ? { ...matchedSeed }
        : {
            building: draft.storage.building,
            space: draft.storage.space,
            gridRowOrContainer: draft.storage.gridRowOrContainer,
            gridColumn: draft.storage.gridColumn,
            rack: draft.storage.rack,
            rackColumn: draft.storage.rackColumn,
            rackLevel: draft.storage.rackLevel,
          };
      nextStatus = draft.destination === "Storage" ? "Stored" : `${draft.destination}-Storage`;
      nextStorage = fullAddr;
      nextLastUsedStorage = fullAddr;
    } else if (draft.destination === "P22" || draft.destination === "P77") {
      if (
        !draft.repair ||
        !draft.repair.responsiblePerson ||
        !draft.repair.sentDate ||
        !draft.repair.expectedReturnDate
      ) {
        return null;
      }
      nextStatus =
        draft.destination === "P22" ? "At CAD Workshop" : "At Supplier";
      nextRepair = {
        environment: draft.destination === "P22" ? "internal" : "external",
        facilityName:
          draft.repair.facilityName?.trim() ||
          (draft.destination === "P22" ? "P22" : ""),
        description: draft.repair.description?.trim() || "",
        responsiblePerson: draft.repair.responsiblePerson.trim(),
        sentDate: draft.repair.sentDate,
        expectedReturnDate: draft.repair.expectedReturnDate,
      };
    } else if (
      draft.destination === "Salvage" ||
      draft.destination === "Trash"
    ) {
      nextStatus = draft.destination;
    }

    const nextRecord: TrackingRecord = {
      ...target,
      contents: nextContents,
      qaReportName: draft.qaReportName ?? target.qaReportName,
      validationNote: draft.validationNote ?? target.validationNote,
      validationPhoto: draft.validationPhoto ?? target.validationPhoto,
      status: nextStatus,
      storage: nextStorage,
      repair: nextRepair,
      reinstallation: undefined,
      updatedAt: today,
      updatedSortOrder: maxSort + 1,
      updatedBy: "Demo operator",
      locallyModified: true,
    };

    applyNextState((s) => ({
      ...s,
      records: s.records.map((r) =>
        r.id === nextRecord.id ? nextRecord : r
      ),
      activeDraft: null,
      lastUsedStorage: nextLastUsedStorage,
    }));

    return nextRecord;
  }, [applyNextState]);

  const commitStorageEdit = useCallback(
    (recordId: string, newAddress: StorageAddress): TrackingRecord | null => {
      const prev = stateRef.current;
      const target = prev.records.find((r) => r.id === recordId);
      if (!target || !prev.role || (target.status === "Pending" && prev.role !== "Reviewer")) return null;
      if (rackIsFull(prev.records, newAddress, recordId)) return null;
      const matched = matchSeedStorageAddress(newAddress);
      const finalAddr = matched ? { ...matched } : { ...newAddress };
      const today = getTodayISO();
      const maxSort = prev.records.reduce(
        (m, r) => Math.max(m, r.updatedSortOrder),
        120
      );
      const nextRecord: TrackingRecord = {
        ...target,
        storage: finalAddr,
        updatedAt: today,
        updatedSortOrder: maxSort + 1,
        updatedBy: "Demo operator",
        locallyModified: true,
      };
      applyNextState((s) => ({
        ...s,
        records: s.records.map((r) =>
          r.id === recordId ? nextRecord : r
        ),
        lastUsedStorage: finalAddr,
      }));
      return nextRecord;
    },
    [applyNextState]
  );

  const commitRepairEdit = useCallback(
    (recordId: string, newRepair: RepairDetails): TrackingRecord | null => {
      const prev = stateRef.current;
      const target = prev.records.find((r) => r.id === recordId);
      if (!target || !prev.role || (target.status === "Pending" && prev.role !== "Reviewer")) return null;
      const today = getTodayISO();
      const maxSort = prev.records.reduce(
        (m, r) => Math.max(m, r.updatedSortOrder),
        120
      );
      const nextRecord: TrackingRecord = {
        ...target,
        repair: { ...newRepair },
        updatedAt: today,
        updatedSortOrder: maxSort + 1,
        updatedBy: "Demo operator",
        locallyModified: true,
      };
      applyNextState((s) => ({
        ...s,
        records: s.records.map((r) =>
          r.id === recordId ? nextRecord : r
        ),
      }));
      return nextRecord;
    },
    [applyNextState]
  );

  const commitMarkReinstalled = useCallback(
    (recordId: string): TrackingRecord | null => {
      const prev = stateRef.current;
      const target = prev.records.find((r) => r.id === recordId);
      if (!target || !prev.role || (target.status === "Pending" && prev.role !== "Reviewer")) return null;
      const today = getTodayISO();
      const maxSort = prev.records.reduce(
        (m, r) => Math.max(m, r.updatedSortOrder),
        120
      );
      const nextRecord: TrackingRecord = {
        ...target,
        status: "Reinstalled",
        reinstallation: {
          date: today,
          operator: "Demo operator",
        },
        updatedAt: today,
        updatedSortOrder: maxSort + 1,
        updatedBy: "Demo operator",
        locallyModified: true,
      };
      applyNextState((s) => ({
        ...s,
        records: s.records.map((r) =>
          r.id === recordId ? nextRecord : r
        ),
      }));
      return nextRecord;
    },
    [applyNextState]
  );

  const importSharedRecord = useCallback(
    (
      snapshot: TrackingRecord,
      forceReplaceLocal = false
    ): { status: "imported" | "conflict"; record: TrackingRecord } => {
      const prev = stateRef.current;
      const existing = prev.records.find((r) => r.id === snapshot.id);
      if (existing && existing.locallyModified && !forceReplaceLocal) {
        return {
          status: "conflict",
          record: existing,
        };
      }

      const maxSort = prev.records.reduce(
        (m, r) => Math.max(m, r.updatedSortOrder),
        120
      );
      const recordToSave: TrackingRecord = {
        ...snapshot,
        isSharedCopy: true,
        locallyModified: forceReplaceLocal ? true : existing?.locallyModified,
        updatedSortOrder: existing ? existing.updatedSortOrder : maxSort + 1,
      };

      applyNextState((s) => {
        const alreadyExists = s.records.some((r) => r.id === snapshot.id);
        const nextRecords = alreadyExists
          ? s.records.map((r) =>
              r.id === snapshot.id ? recordToSave : r
            )
          : [recordToSave, ...s.records];
        return {
          ...s,
          records: nextRecords,
        };
      });

      return {
        status: "imported",
        record: recordToSave,
      };
    },
    [applyNextState]
  );

  const createCataloguePart = useCallback(
    (input: CreatePartNumberInput): CatalogueItem | null => {
      const prev = stateRef.current;
      if (prev.role !== "Reviewer") return null;
      const existingAll = [...(prev.customParts ?? []), ...CATALOGUE_ITEMS];
      const normalizedPN = input.partNumber.trim().toUpperCase();
      if (
        !normalizedPN ||
        existingAll.some((item) => item.partNumber.trim().toUpperCase() === normalizedPN)
      ) {
        return null;
      }

      const today = getTodayISO();
      const newItem: CatalogueItem = {
        key: `CUS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        partNumber: normalizedPN,
        description: input.description.trim(),
        fullDescription: (input.fullDescription ?? input.description).trim(),
        cars: input.cars,
        isCustom: true,
        sectionCode: input.sectionCode,
        suffix: input.suffix,
        uom: input.uom,
        buyer: input.buyer,
        classification: input.classification,
        dnbType: input.dnbType,
        createdBy: prev.role ?? "Operator",
        createdAt: today,
      };

      CATALOGUE_BY_KEY[newItem.key] = newItem;

      applyNextState((s) => {
        const nextCustom = [newItem, ...(s.customParts ?? [])];
        syncCustomPartsMap(nextCustom);
        return {
          ...s,
          customParts: nextCustom,
        };
      });

      return newItem;
    },
    [applyNextState]
  );

  const verifyCataloguePart = useCallback(
    (key: string) => {
      const prev = stateRef.current;
      if (prev.role !== "Reviewer") return;
      const today = getTodayISO();
      applyNextState((s) => {
        const nextCustom = (s.customParts ?? []).map((item) =>
          item.key === key
            ? { ...item, verifiedBy: "Reviewer", verifiedAt: today }
            : item
        );
        syncCustomPartsMap(nextCustom);
        return {
          ...s,
          customParts: nextCustom,
        };
      });
    },
    [applyNextState]
  );

  const resetDemoData = useCallback(() => {
    const fresh = { ...createFreshState(), role: stateRef.current.role };
    syncCustomPartsMap([]);
    stateRef.current = fresh;
    saveToStorage(fresh);
    setState(fresh);
    setFlash(null);
  }, []);

  const customParts = state.customParts ?? [];
  const catalogueItems = useMemo(
    () => [...customParts, ...CATALOGUE_ITEMS],
    [customParts]
  );

  const value = useMemo<DemoStoreContextValue>(
    () => ({
      hydrated,
      role: state.role,
      canReview: state.role === "Reviewer",
      signIn, logOut, persistenceError,
      seedDateISO: state.seedDateISO,
      records: state.records,
      catalogueItems,
      customParts,
      createCataloguePart,
      verifyCataloguePart,
      activeDraft: state.activeDraft,
      lastUsedOrigin: state.lastUsedOrigin,
      lastUsedStorage: state.lastUsedStorage,
      flash,
      setFlashMessage,
      clearFlashMessage,
      getRecordById,
      getRecordByCode,
      getInitialOriginForNewEntry,
      startOrUpdateNewEntryDraft,
      startOrUpdateRoutingDraft,
      discardActiveDraft,
      commitNewEntryDraft,
      commitBomEntries,
      previewBomTrackingCodes,
      commitRoutingDraft,
      commitStorageEdit,
      commitRepairEdit,
      commitMarkReinstalled,
      importSharedRecord,
      resetDemoData,
    }),
    [
      hydrated,
      signIn, logOut, persistenceError,
      state,
      catalogueItems,
      customParts,
      createCataloguePart,
      verifyCataloguePart,
      flash,
      setFlashMessage,
      clearFlashMessage,
      getRecordById,
      getRecordByCode,
      getInitialOriginForNewEntry,
      startOrUpdateNewEntryDraft,
      startOrUpdateRoutingDraft,
      discardActiveDraft,
      commitNewEntryDraft,
      commitBomEntries,
      previewBomTrackingCodes,
      commitRoutingDraft,
      commitStorageEdit,
      commitRepairEdit,
      commitMarkReinstalled,
      importSharedRecord,
      resetDemoData,
    ]
  );

  return (
    <DemoStoreContext.Provider value={value}>
      {children}
    </DemoStoreContext.Provider>
  );
}

export function useDemoStore(): DemoStoreContextValue {
  const ctx = useContext(DemoStoreContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used inside DemoStoreProvider");
  }
  return ctx;
}
