"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, RotateCcw, Train } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import {
  CARS_BY_MODEL,
  formatOriginSummary,
  ORIGIN_TREE,
} from "@/lib/seeds";
import { findMotherIdForOrigin } from "@/lib/bom-hierarchy";
import {
  CarName,
  CarNumber,
  ContentEntry,
  MainLocation,
  OriginSelection,
} from "@/lib/types";

export default function AddOriginPage() {
  const router = useRouter();
  const {
    activeDraft,
    getInitialOriginForNewEntry,
    startOrUpdateNewEntryDraft,
    discardActiveDraft,
  } = useDemoStore();

  const existingNewDraft =
    activeDraft?.kind === "new-entry" ? activeDraft : null;

  useEffect(() => {
    if (!existingNewDraft) {
      const initOrigin = getInitialOriginForNewEntry();
      startOrUpdateNewEntryDraft(() => ({
        kind: "new-entry",
        recordType: "individual",
        stage: "origin",
        origin: initOrigin,
        contents: [],
        searchQuery: "",
      }));
    }
  }, [existingNewDraft, getInitialOriginForNewEntry, startOrUpdateNewEntryDraft]);

  const recordType = existingNewDraft?.recordType ?? "individual";
  const origin: OriginSelection =
    existingNewDraft?.origin ?? getInitialOriginForNewEntry();
  const contents = existingNewDraft?.contents ?? [];

  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [undoState, setUndoState] = useState<{
    origin: OriginSelection;
    contents: ContentEntry[];
  } | null>(null);
  const [errors, setErrors] = useState<{
    carName?: string;
    carNumber?: string;
    mainLocation?: string;
  }>({});

  const availableCarNumbers: CarNumber[] = origin.carName
    ? CARS_BY_MODEL[origin.carName]
    : [];

  const selectedOriginNode = ORIGIN_TREE.find(
    (n) => n.mainLocation === origin.mainLocation
  );

  const subLocations = selectedOriginNode?.subLocations ?? [];
  const level3Options =
    selectedOriginNode?.level3BySubLocation && origin.subLocation
      ? selectedOriginNode.level3BySubLocation[origin.subLocation] ?? []
      : [];

  const updateOriginAndContents = (
    nextOrigin: OriginSelection,
    nextContents: ContentEntry[] = contents
  ) => {
    startOrUpdateNewEntryDraft((prev) => ({
      ...prev,
      kind: "new-entry",
      recordType: prev?.recordType ?? recordType,
      stage: "origin",
      origin: nextOrigin,
      contents: nextContents,
      searchQuery: prev?.searchQuery ?? "",
    }));
  };

  // Changing car model clears car number, origin and parts
  const handleCarNameChange = (newCarName: CarName) => {
    if (newCarName === origin.carName) return;
    setErrors({});
    setUndoState({ origin: { ...origin }, contents: [...contents] });
    setResetNotice("Choose an origin and parts for the new car.");
    updateOriginAndContents(
      {
        carName: newCarName,
        carNumber: "",
        mainLocation: "",
        subLocation: "",
        level3: "",
      },
      []
    );
  };

  // Changing car number clears origin and parts
  const handleCarNumberChange = (newCarNumber: CarNumber) => {
    if (newCarNumber === origin.carNumber) return;
    setErrors({});
    setUndoState({ origin: { ...origin }, contents: [...contents] });
    setResetNotice("Choose an origin and parts for the new car.");
    updateOriginAndContents(
      {
        carName: origin.carName,
        carNumber: newCarNumber,
        mainLocation: "",
        subLocation: "",
        level3: "",
      },
      []
    );
  };

  // Changing main origin clears sublocation and third level, keeps selected parts
  const handleMainLocationChange = (newMain: MainLocation | "") => {
    setErrors({});
    setResetNotice(null);
    updateOriginAndContents(
      {
        ...origin,
        mainLocation: newMain,
        subLocation: "",
        level3: "",
        motherId: findMotherIdForOrigin(origin.carName, newMain),
        childId: undefined,
      },
      contents
    );
  };

  // Changing sublocation clears only third level
  const handleSubLocationChange = (newSub: string) => {
    setResetNotice(null);
    updateOriginAndContents(
      {
        ...origin,
        subLocation: newSub,
        level3: "",
      },
      contents
    );
  };

  const handleLevel3Change = (newL3: string) => {
    updateOriginAndContents(
      {
        ...origin,
        level3: newL3,
      },
      contents
    );
  };

  const handleUndo = () => {
    if (!undoState) return;
    updateOriginAndContents(undoState.origin, undoState.contents);
    setUndoState(null);
    setResetNotice(null);
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: {
      carName?: string;
      carNumber?: string;
      mainLocation?: string;
    } = {};

    if (!origin.carName) {
      nextErrors.carName = "Select a car model to continue.";
    }
    if (!origin.carNumber) {
      nextErrors.carNumber = "Select a car number for this model.";
    }
    if (!origin.mainLocation) {
      nextErrors.mainLocation = "Select the main location in the car.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    startOrUpdateNewEntryDraft((prev) => ({
      ...prev,
      kind: "new-entry",
      recordType: prev?.recordType ?? recordType,
      stage: prev?.isList ? "review" : "picker",
      origin,
      contents: prev?.contents ?? contents,
      searchQuery: prev?.searchQuery ?? "",
    }));

    router.push(existingNewDraft?.isList ? "/add/review" : "/add/parts");
  };

  return (
    <AppShell
      title={existingNewDraft?.isList ? "Shared place on the car" : "Where did this part come from?"}
      subtitle="Project: Sleeper"
      stepIndicator={existingNewDraft?.isList ? "2 of 3 · Shared origin" : "1 of 3 · Origin"}
      stepProgress={existingNewDraft?.isList ? 2 : 1}
      stepCount={3}
      backHref={existingNewDraft?.isList ? "/add/list" : "/add"}
      focusedForm
      rightAction={
        <button
          type="button"
          onClick={() => {
            discardActiveDraft();
            router.push("/");
          }}
          className="text-xs font-semibold text-[#dc2626] hover:underline px-1.5 py-1"
        >
          Discard
        </button>
      }
    >
      {resetNotice && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-amber-50 border border-amber-300 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-amber-950"
        >
          <span className="font-semibold">{resetNotice}</span>
          {undoState && (
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-amber-400 bg-white font-semibold text-amber-900 hover:bg-amber-100 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {existingNewDraft?.isList ? (
          <div className="rounded-lg bg-white border border-slate-200 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">Car from selected parts</p>
            <p className="font-bold mt-1">{origin.carName} {origin.carNumber}</p>
            <p className="text-sm text-slate-600 mt-2">This location will be copied to {recordType === "box" ? "the box" : `all ${contents.length} tags`}.</p>
          </div>
        ) : (<>
        {/* Car model */}
        <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5">
              Car name <span className="text-[#dc2626]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(["CHATEAU", "MANOR"] as const).map((model) => (
                <button
                  key={model}
                  type="button"
                  onClick={() => handleCarNameChange(model)}
                  className={`h-11 rounded border font-display font-bold text-sm transition ${
                    origin.carName === model
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {model}
                </button>
              ))}
            </div>
            {errors.carName && (
              <p className="text-xs font-semibold text-red-600 mt-1">
                {errors.carName}
              </p>
            )}
          </div>

          {/* Car number */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5">
              Car number <span className="text-[#dc2626]">*</span>
            </label>
            <select aria-label="Car number" value={origin.carNumber} onChange={(e) => handleCarNumberChange(e.target.value)} className="w-full h-11 px-3 rounded border border-slate-300 bg-white text-sm">
              <option value="">Select car number…</option>
              {availableCarNumbers.map((number) => <option key={number} value={number}>{number}</option>)}
            </select>
            {errors.carNumber && (
              <p className="text-xs font-semibold text-red-600 mt-1">
                {errors.carNumber}
              </p>
            )}
          </div>
        </div>

        </>)}

        {/* Location in car */}
        <div className="rounded-lg bg-white border border-slate-200 p-4 space-y-4">
          <div>
            <label
              htmlFor="main-location-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
            >
              Main location in car <span className="text-[#dc2626]">*</span>
            </label>
            <select
              id="main-location-select"
              disabled={!origin.carName || !origin.carNumber}
              value={origin.mainLocation}
              onChange={(e) =>
                handleMainLocationChange(e.target.value as MainLocation | "")
              }
              className="w-full h-11 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">Select main location...</option>
              {ORIGIN_TREE.map((node) => {
                const linkedMother = findMotherIdForOrigin(
                  origin.carName,
                  node.mainLocation
                );
                return (
                  <option key={node.mainLocation} value={node.mainLocation}>
                    {node.mainLocation}
                    {linkedMother ? ` (Mother ID ${linkedMother})` : ""}
                  </option>
                );
              })}
            </select>
            {errors.mainLocation && (
              <p className="text-xs font-semibold text-red-600 mt-1">
                {errors.mainLocation}
              </p>
            )}
          </div>

          {origin.mainLocation && subLocations.length > 0 && (
            <div>
              <label
                htmlFor="sub-location-select"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
              >
                Sub location in car
              </label>
              <select
                id="sub-location-select"
                value={origin.subLocation || "Not specified"}
                onChange={(e) =>
                  handleSubLocationChange(
                    e.target.value === "Not specified" ? "" : e.target.value
                  )
                }
                className="w-full h-11 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
              >
                <option value="Not specified">Not specified</option>
                {subLocations.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          )}

          {origin.mainLocation &&
            (level3Options.length > 0 ? (
              <div>
                <label
                  htmlFor="level3-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
                >
                  Level 3 in car
                </label>
                <select
                  id="level3-select"
                  value={origin.level3 || "Not specified"}
                  onChange={(e) =>
                    handleLevel3Change(
                      e.target.value === "Not specified" ? "" : e.target.value
                    )
                  }
                  className="w-full h-11 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
                >
                  <option value="Not specified">Not specified</option>
                  {level3Options.map((l3) => (
                    <option key={l3} value={l3}>
                      {l3}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="text-xs text-slate-500 pt-1">
                Level 3 in car: No further location detail
              </div>
            ))}
        </div>

        {/* Live summary */}
        <div className="rounded-lg bg-slate-100 border border-slate-200 px-3.5 py-3 flex items-center gap-2.5">
          <Train className="w-4 h-4 text-sky-700 shrink-0" />
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Recorded origin summary
            </div>
            <div className="text-sm font-bold text-slate-900">
              {formatOriginSummary(origin)}
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
        >
          <span>
            {existingNewDraft?.isList ? "Review list" : recordType === "box" ? "Choose contents" : "Choose part"}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </AppShell>
  );
}
