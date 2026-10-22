"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Train, Warehouse } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import {
  formatOriginSummary,
  formatStorageAddress,
  matchSeedStorageAddress,
  STORAGE_ADDRESSES,
} from "@/lib/seeds";
import { rackIsFull, rackOccupancy, SAMPLE_RACK_CAPACITIES } from "@/lib/workflow";
import { StorageAddress } from "@/lib/types";

function uniqueStrings(arr: Array<string | undefined>): string[] {
  return Array.from(new Set(arr.filter((v): v is string => Boolean(v))));
}

function StorageFormContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEditMode = searchParams.get("mode") === "edit";

  const {
    records,
    getRecordById,
    activeDraft,
    lastUsedStorage,
    startOrUpdateRoutingDraft,
    commitStorageEdit,
    setFlashMessage,
  } = useDemoStore();

  const record = getRecordById(params.id);
  const routingDraft =
    activeDraft?.kind === "routing" && activeDraft.recordId === params.id
      ? activeDraft
      : null;

  const initialAddress: Partial<StorageAddress> = isEditMode
    ? record?.storage ?? { building: "Building A" }
    : routingDraft?.storage ?? { building: "Building A" };

  const [building, setBuilding] = useState<string>(
    initialAddress.building || "Building A"
  );
  const [space, setSpace] = useState<"Inside" | "Outside" | "Container" | "">(
    initialAddress.space || ""
  );
  const [gridRowOrContainer, setGridRowOrContainer] = useState<string>(
    initialAddress.gridRowOrContainer || ""
  );
  const [gridColumn, setGridColumn] = useState<string>(
    initialAddress.gridColumn || ""
  );
  const [rack, setRack] = useState<string>(initialAddress.rack || "");
  const [rackColumn, setRackColumn] = useState<string>(
    initialAddress.rackColumn || ""
  );
  const [rackLevel, setRackLevel] = useState<string>(
    initialAddress.rackLevel || ""
  );
  const [error, setError] = useState<string | null>(null);

  // Sync from record if edit mode loads after hydration
  useEffect(() => {
    if (isEditMode && record?.storage) {
      setBuilding(record.storage.building || "Building A");
      setSpace(record.storage.space || "");
      setGridRowOrContainer(record.storage.gridRowOrContainer || "");
      setGridColumn(record.storage.gridColumn || "");
      setRack(record.storage.rack || "");
      setRackColumn(record.storage.rackColumn || "");
      setRackLevel(record.storage.rackLevel || "");
    }
  }, [isEditMode, record?.id]);

  // Derived valid options from STORAGE_ADDRESSES
  const matchingBuilding = STORAGE_ADDRESSES.filter(
    (s) => s.building === building
  );
  const spaceOptions = uniqueStrings(matchingBuilding.map((s) => s.space)) as Array<
    "Inside" | "Outside" | "Container"
  >;

  const matchingSpace = matchingBuilding.filter((s) => s.space === space);
  const rowOrContainerOptions = uniqueStrings(
    matchingSpace.map((s) => s.gridRowOrContainer)
  );

  const matchingRow = matchingSpace.filter(
    (s) => s.gridRowOrContainer === gridRowOrContainer
  );
  const gridColumnOptions = uniqueStrings(matchingRow.map((s) => s.gridColumn));

  const matchingGrid = matchingRow.filter(
    (s) => (s.gridColumn ?? "") === (gridColumn ?? "")
  );
  const rackOptions = uniqueStrings(matchingGrid.map((s) => s.rack));

  const matchingRack = matchingGrid.filter((s) => (s.rack ?? "") === (rack ?? ""));
  const rackColumnOptions = uniqueStrings(matchingRack.map((s) => s.rackColumn));

  const matchingRackCol = matchingRack.filter(
    (s) => (s.rackColumn ?? "") === (rackColumn ?? "")
  );
  const rackLevelOptions = uniqueStrings(matchingRackCol.map((s) => s.rackLevel));

  // Auto-fill single valid downstream choices visibly (spec section 2 & C6)
  useEffect(() => {
    if (space && rowOrContainerOptions.length === 1 && !gridRowOrContainer) {
      setGridRowOrContainer(rowOrContainerOptions[0]);
    }
  }, [space, rowOrContainerOptions, gridRowOrContainer]);

  useEffect(() => {
    if (
      space &&
      space !== "Container" &&
      gridRowOrContainer &&
      gridColumnOptions.length === 1 &&
      !gridColumn
    ) {
      setGridColumn(gridColumnOptions[0]);
    }
  }, [space, gridRowOrContainer, gridColumnOptions, gridColumn]);

  useEffect(() => {
    if (
      gridRowOrContainer &&
      (space === "Container" || gridColumn) &&
      rackOptions.length === 1 &&
      !rackIsFull(records, { space: "Inside", rack: rackOptions[0] }, params.id) &&
      !rack
    ) {
      setRack(rackOptions[0]);
    }
  }, [space, gridRowOrContainer, gridColumn, rackOptions, rack]);

  useEffect(() => {
    if (rack && rackColumnOptions.length === 1 && !rackColumn) {
      setRackColumn(rackColumnOptions[0]);
    }
  }, [rack, rackColumnOptions, rackColumn]);

  useEffect(() => {
    if (rackColumn && rackLevelOptions.length === 1 && !rackLevel) {
      setRackLevel(rackLevelOptions[0]);
    }
  }, [rackColumn, rackLevelOptions, rackLevel]);

  if (!record) {
    return (
      <AppShell title="Storage location" backHref="/records">
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center">
          <p className="text-sm text-slate-600 mb-4">Record not found.</p>
          <Link
            href="/records"
            className="px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
          >
            Back to Records
          </Link>
        </div>
      </AppShell>
    );
  }

  const currentCandidate: Partial<StorageAddress> = {
    building,
    space: space || undefined,
    gridRowOrContainer: gridRowOrContainer || undefined,
    gridColumn: space === "Container" ? undefined : gridColumn || undefined,
    rack: rack || undefined,
    rackColumn: rack ? rackColumn || undefined : undefined,
    rackLevel: rack ? rackLevel || undefined : undefined,
  };

  const selectedRackFull = rackIsFull(records, currentCandidate, record.id);
  const matchedCompleteAddress = matchSeedStorageAddress(currentCandidate);

  const isUnchangedInEditMode =
    isEditMode &&
    Boolean(record.storage) &&
    Boolean(matchedCompleteAddress) &&
    formatStorageAddress(record.storage) ===
      formatStorageAddress(matchedCompleteAddress);

  const handleSpaceChange = (nextSpace: "Inside" | "Outside" | "Container") => {
    setError(null);
    setSpace(nextSpace);
    setGridRowOrContainer("");
    setGridColumn("");
    setRack("");
    setRackColumn("");
    setRackLevel("");
  };

  const handleRowOrContainerChange = (val: string) => {
    setError(null);
    setGridRowOrContainer(val);
    setGridColumn("");
    setRack("");
    setRackColumn("");
    setRackLevel("");
  };

  const handleGridColumnChange = (val: string) => {
    setError(null);
    setGridColumn(val);
    setRack("");
    setRackColumn("");
    setRackLevel("");
  };

  const handleRackChange = (val: string) => {
    if (rackIsFull(records, { space: "Inside", rack: val }, record.id)) {
      setError(`${val} is full. Choose an available rack or a location without a rack.`);
      return;
    }
    setError(null);
    setRack(val);
    setRackColumn("");
    setRackLevel("");
  };

  const handleRackColumnChange = (val: string) => {
    setError(null);
    setRackColumn(val);
    setRackLevel("");
  };

  const handleApplyLastUsed = (addr: StorageAddress) => {
    if (rackIsFull(records, addr, record.id)) {
      setError(`${addr.rack} is full. Choose another location.`);
      return;
    }
    setError(null);
    setBuilding(addr.building);
    setSpace(addr.space);
    setGridRowOrContainer(addr.gridRowOrContainer);
    setGridColumn(addr.gridColumn ?? "");
    setRack(addr.rack ?? "");
    setRackColumn(addr.rackColumn ?? "");
    setRackLevel(addr.rackLevel ?? "");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedCompleteAddress) {
      setError("Complete all required storage address fields to continue.");
      return;
    }

    if (selectedRackFull) {
      setError(`${rack} is full. Choose an available rack or a location without a rack.`);
      return;
    }
    if (isEditMode) {
      if (isUnchangedInEditMode) return;
      if (!commitStorageEdit(record.id, matchedCompleteAddress)) {
        setError("This rack is full. Choose another location.");
        return;
      }
      setFlashMessage("Storage location updated", "success");
      router.push(`/records/${record.id}`);
      return;
    }

    startOrUpdateRoutingDraft(record.id, (prev) => ({
      kind: "routing",
      recordId: record.id,
      ...prev,
      destination: prev?.destination ?? "Storage",
      stage: "confirm",
      storage: matchedCompleteAddress,
    }));
    router.push(`/records/${record.id}/confirm`);
  };

  return (
    <AppShell
      title={isEditMode ? "Edit storage location" : "Choose storage location"}
      backHref={
        isEditMode
          ? `/records/${record.id}/update`
          : `/records/${record.id}/destination`
      }
      focusedForm
    >
      {/* Record & Origin in car context */}
      <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 mb-4">
        <div className="font-display font-bold text-sm text-slate-900 tabular-nums">
          {record.code}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-0.5">
          <Train className="w-3.5 h-3.5 text-sky-700 shrink-0" />
          <span>Origin in car: {formatOriginSummary(record.origin)}</span>
        </div>
      </div>

      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <h2 className="text-sm font-bold">Rack availability</h2>
        <p className="text-xs text-slate-500 mt-1 mb-3">Sample limits · Real rack capacities have not been supplied. A stored box counts as one record.</p>
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(SAMPLE_RACK_CAPACITIES).map(([name, capacity]) => {
            const occupied = rackOccupancy(records, name);
            const full = occupied >= capacity;
            return <div key={name} className={`rounded border p-3 ${full ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
              <p className="text-sm font-bold">{name}</p><p className="text-lg font-bold mt-1">{occupied} / {capacity}</p><p className="text-xs">{full ? "Full" : "Available"}</p>
            </div>;
          })}
        </div>
        <p className="text-xs text-slate-500 mt-3">Full racks cannot take another record. Outside and container locations have no rack limit.</p>
      </section>
      {/* Last used location helper (routing mode) */}
      {!isEditMode && lastUsedStorage && (
        <div className="rounded-lg bg-sky-50 border border-sky-200 p-3.5 mb-4 flex items-center justify-between gap-3">
          <div className="text-xs">
            <div className="font-bold text-sky-950 uppercase tracking-wider">
              Last used location
            </div>
            <div className="text-sky-900 font-medium mt-0.5">
              {formatStorageAddress(lastUsedStorage)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleApplyLastUsed(lastUsedStorage)}
            className="px-3 py-1.5 rounded bg-white border border-sky-300 text-xs font-bold text-sky-900 hover:bg-sky-100 shrink-0"
          >
            Use location
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Group 1: Building and space */}
        <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            1. Building and space
          </h2>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1">
              Main building <span className="text-[#dc2626]">*</span>
            </label>
            <input
              type="text"
              readOnly
              value={building}
              className="w-full h-10 px-3 rounded bg-slate-100 border border-slate-300 text-sm font-semibold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5">
              Storage space <span className="text-[#dc2626]">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {spaceOptions.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => handleSpaceChange(sp)}
                  className={`h-10 rounded border text-xs font-bold transition ${
                    space === sp
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Group 2: Position */}
        {space && (
          <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-3.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Position
            </h2>

            {space === "Container" ? (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5">
                  Container <span className="text-[#dc2626]">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {rowOrContainerOptions.map((cont) => (
                    <button
                      key={cont}
                      type="button"
                      onClick={() => handleRowOrContainerChange(cont)}
                      className={`h-10 rounded border text-xs font-bold transition ${
                        gridRowOrContainer === cont
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      {cont}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="grid-row-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
                  >
                    Grid row <span className="text-[#dc2626]">*</span>
                  </label>
                  <select
                    id="grid-row-select"
                    value={gridRowOrContainer}
                    onChange={(e) => handleRowOrContainerChange(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
                  >
                    <option value="">Select row...</option>
                    {rowOrContainerOptions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="grid-col-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
                  >
                    Grid column <span className="text-[#dc2626]">*</span>
                  </label>
                  <select
                    id="grid-col-select"
                    disabled={!gridRowOrContainer}
                    value={gridColumn}
                    onChange={(e) => handleGridColumnChange(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 disabled:bg-slate-100"
                  >
                    <option value="">Select column...</option>
                    {gridColumnOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Group 3: Rack (only if the chosen position has configured racks) */}
        {space &&
          gridRowOrContainer &&
          (space === "Container" || gridColumn) &&
          (rackOptions.length > 0 ? (
            <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-3.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                3. Rack
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="rack-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
                  >
                    Rack number <span className="text-[#dc2626]">*</span>
                  </label>
                  <select
                    id="rack-select"
                    value={rack}
                    onChange={(e) => handleRackChange(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
                  >
                    <option value="">Select rack...</option>
                    {rackOptions.map((rk) => (
                      <option key={rk} value={rk}>
                        {rk} · {rackOccupancy(records, rk)}/{SAMPLE_RACK_CAPACITIES[rk]} {rackOccupancy(records, rk) >= SAMPLE_RACK_CAPACITIES[rk] ? "(Full)" : "(Available)"}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rack-col-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
                  >
                    Rack column <span className="text-[#dc2626]">*</span>
                  </label>
                  <select
                    id="rack-col-select"
                    disabled={!rack}
                    value={rackColumn}
                    onChange={(e) => handleRackColumnChange(e.target.value)}
                    className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 disabled:bg-slate-100"
                  >
                    <option value="">Select column...</option>
                    {rackColumnOptions.map((rc) => (
                      <option key={rc} value={rc}>
                        {rc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="rack-level-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
                  >
                    Rack level <span className="text-[#dc2626]">*</span>
                  </label>
                  <select
                    id="rack-level-select"
                    disabled={!rackColumn}
                    value={rackLevel}
                    onChange={(e) => {
                      setError(null);
                      setRackLevel(e.target.value);
                    }}
                    className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 disabled:bg-slate-100"
                  >
                    <option value="">Select level...</option>
                    {rackLevelOptions.map((rl) => (
                      <option key={rl} value={rl}>
                        {rl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          ) : (
            <div className="rounded-lg bg-slate-100 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
              {space === "Container"
                ? `Configured container: ${gridRowOrContainer} (no rack levels applicable)`
                : "Floor position (no rack levels configured at this position)"}
            </div>
          ))}

        {/* Live Storage location summary */}
        <div className="rounded-lg bg-slate-100 border border-slate-200 p-3.5 flex items-center gap-2.5">
          <Warehouse className="w-4 h-4 text-sky-700 shrink-0" />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Storage location summary
            </div>
            <div className="text-sm font-bold text-slate-900">
              {space
                ? formatStorageAddress(currentCandidate)
                : "Select a storage space to build the address"}
            </div>
          </div>
        </div>

        {selectedRackFull && <p role="alert" className="text-sm text-red-700">{rack} is full. Choose another rack or a location without a rack.</p>}

        {error && (
          <p role="alert" className="text-xs font-semibold text-red-600">
            {error}
          </p>
        )}

        {isEditMode && isUnchangedInEditMode ? (
          <div className="rounded-lg bg-slate-100 border border-slate-300 p-3.5 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-slate-700">
              No changes to save
            </span>
            <Link
              href={`/records/${record.id}`}
              className="px-3.5 py-2 rounded bg-white border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              Back
            </Link>
          </div>
        ) : (
          <button
            type="submit"
            disabled={!matchedCompleteAddress || selectedRackFull}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            {isEditMode ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Save location</span>
              </>
            ) : (
              <>
                <span>Review storage</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </form>
    </AppShell>
  );
}

export default function StorageLocationPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Storage location">
          <div className="text-sm text-slate-500 py-8 text-center">
            Loading storage form...
          </div>
        </AppShell>
      }
    >
      <StorageFormContent />
    </Suspense>
  );
}
