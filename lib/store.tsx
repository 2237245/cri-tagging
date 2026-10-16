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
  ContentEntry,
  MainLocation,
  NewEntryDraft,
  OriginSelection,
  RecordType,
  RepairDetails,
  RoutingDraft,
  StorageAddress,
  TrackingRecord,
} from "./types";
import {
  buildSeedRecords,
  generateTrackingCode,
  getNextAvailableSuffix,
  getTodayISO,
  matchSeedStorageAddress,
} from "./seeds";

const STORAGE_KEY = "cri_tagging_demo_state_v1";

interface PersistedState {
  seedDateISO: string;
  records: TrackingRecord[];
  activeDraft: ActiveDraft | null;
  nextSequence: number;
  lastUsedOrigin: OriginSelection | null;
  lastUsedStorage: StorageAddress | null;
}

interface FlashBanner {
  id: number;
  text: string;
  tone?: "success" | "info";
}

interface DemoStoreContextValue {
  hydrated: boolean;
  seedDateISO: string;
  records: TrackingRecord[];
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
  commitNewEntryDraft: () => TrackingRecord | null;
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
    records: buildSeedRecords(seedDateISO),
    activeDraft: null,
    nextSequence: 101,
    lastUsedOrigin: null,
    lastUsedStorage: null,
  };
}

function saveToStorage(next: PersistedState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in demo
  }
}

export function DemoStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => createFreshState());
  const stateRef = useRef<PersistedState>(state);
  const [hydrated, setHydrated] = useState(false);
  const [flash, setFlash] = useState<FlashBanner | null>(null);

  const applyNextState = useCallback(
    (updater: (prev: PersistedState) => PersistedState): PersistedState => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      saveToStorage(next);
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

  const commitNewEntryDraft = useCallback((): TrackingRecord | null => {
    const prev = stateRef.current;
    if (!prev.activeDraft || prev.activeDraft.kind !== "new-entry") {
      return null;
    }
    const draft = prev.activeDraft;
    if (
      !draft.origin.carName ||
      !draft.origin.carNumber ||
      !draft.origin.mainLocation ||
      draft.contents.length === 0
    ) {
      return null;
    }

    const carName = draft.origin.carName as CarName;
    const carNumber = draft.origin.carNumber as CarNumber;
    const mainLocation = draft.origin.mainLocation as MainLocation;

    if (draft.pendingId) {
      const existing = prev.records.find((r) => r.id === draft.pendingId);
      if (existing) {
        applyNextState((s) => ({ ...s, activeDraft: null }));
        return existing;
      }
    }

    const suffix = getNextAvailableSuffix(prev.records, prev.nextSequence);
    const code =
      draft.pendingCode ||
      generateTrackingCode(
        draft.recordType,
        carName,
        carNumber,
        mainLocation,
        suffix
      );

    const randomPart = Math.random().toString(36).slice(2, 8);
    const id = draft.pendingId || `REC-${Date.now()}-${randomPart}`;
    const today = getTodayISO();
    const maxSort = prev.records.reduce(
      (m, r) => Math.max(m, r.updatedSortOrder),
      120
    );

    const newRecord: TrackingRecord = {
      id,
      code,
      type: draft.recordType as RecordType,
      origin: {
        carName,
        carNumber,
        mainLocation,
        subLocation: draft.origin.subLocation || "",
        level3: draft.origin.level3 || "",
      },
      contents: draft.contents.map((c: ContentEntry) => ({ ...c })),
      status: "Pending",
      createdAt: today,
      createdBy: "Demo operator",
      updatedAt: today,
      updatedSortOrder: maxSort + 1,
      updatedBy: "Demo operator",
      locallyModified: true,
    };

    applyNextState((s) => ({
      ...s,
      records: [newRecord, ...s.records],
      activeDraft: null,
      nextSequence: suffix + 1,
      lastUsedOrigin: {
        carName,
        carNumber,
        mainLocation,
        subLocation: draft.origin.subLocation || "",
        level3: draft.origin.level3 || "",
      },
    }));

    return newRecord;
  }, [applyNextState]);

  const commitRoutingDraft = useCallback((): TrackingRecord | null => {
    const prev = stateRef.current;
    if (!prev.activeDraft || prev.activeDraft.kind !== "routing") {
      return null;
    }
    const draft = prev.activeDraft;
    const target = prev.records.find((r) => r.id === draft.recordId);
    if (!target || !draft.destination) return null;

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
      nextStatus = "Stored";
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
      if (!target) return null;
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
      if (!target) return null;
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
      if (!target) return null;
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

  const resetDemoData = useCallback(() => {
    const fresh = createFreshState();
    stateRef.current = fresh;
    saveToStorage(fresh);
    setState(fresh);
    setFlash(null);
  }, []);

  const value = useMemo<DemoStoreContextValue>(
    () => ({
      hydrated,
      seedDateISO: state.seedDateISO,
      records: state.records,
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
      commitRoutingDraft,
      commitStorageEdit,
      commitRepairEdit,
      commitMarkReinstalled,
      importSharedRecord,
      resetDemoData,
    }),
    [
      hydrated,
      state,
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
