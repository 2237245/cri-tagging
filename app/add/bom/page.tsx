"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  GitBranch,
  Layers,
  Printer,
  Search,
  SkipForward,
  Train,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { CARS_BY_MODEL } from "@/lib/seeds";
import {
  buildConsolidatedBomUnits,
  countPhysicalUnits,
  findMotherSection,
  getMotherSectionsForCar,
  MotherIdSection,
} from "@/lib/bom-hierarchy";
import { CarName, CarNumber } from "@/lib/types";

export default function AddBomWorkflowPage() {
  const router = useRouter();
  const {
    commitBomEntries,
    previewBomTrackingCodes,
    setFlashMessage,
  } = useDemoStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [carName, setCarName] = useState<CarName>("CHATEAU");
  const [carNumber, setCarNumber] = useState<CarNumber>("8201");
  const [selectedMotherId, setSelectedMotherId] = useState<string>("510");
  const [sectionSearch, setSectionSearch] = useState<string>("");

  const [selectedChildIds, setSelectedChildIds] = useState<string[]>([
    "108",
    "110",
  ]);
  const [excludedUnitKeys, setExcludedUnitKeys] = useState<string[]>([]);
  const submittingRef = useRef(false);

  const availableCarNumbers = CARS_BY_MODEL[carName] ?? [];
  const carMotherSections = useMemo(
    () => getMotherSectionsForCar(carName),
    [carName]
  );

  const filteredMotherSections = useMemo(() => {
    const q = sectionSearch.trim().toLowerCase();
    if (!q) return carMotherSections;
    return carMotherSections.filter(
      (s) =>
        s.sectionName.toLowerCase().includes(q) ||
        s.motherId.toLowerCase().includes(q) ||
        s.sowTitle.toLowerCase().includes(q) ||
        s.sectionCode.toLowerCase().includes(q)
    );
  }, [carMotherSections, sectionSearch]);

  const activeSection: MotherIdSection | undefined = useMemo(
    () => findMotherSection(carName, selectedMotherId),
    [carName, selectedMotherId]
  );

  const hasChildren = Boolean(activeSection && activeSection.children.length > 0);

  const handleSwitchCarModel = (nextModel: CarName) => {
    if (nextModel === carName) return;
    const defaultNumber = nextModel === "MANOR" ? "8310" : "8201";
    const nextSections = getMotherSectionsForCar(nextModel);
    const defaultMother = nextSections[0]?.motherId ?? "";
    const defaultChildren =
      nextSections[0]?.children.slice(0, 2).map((c) => c.childId) ?? [];

    setCarName(nextModel);
    setCarNumber(defaultNumber);
    setSelectedMotherId(defaultMother);
    setSelectedChildIds(defaultChildren);
    setExcludedUnitKeys([]);
  };

  const handleSelectMother = (section: MotherIdSection) => {
    setSelectedMotherId(section.motherId);
    setExcludedUnitKeys([]);
    if (section.children.length > 0) {
      // Pre-select first 2 child IDs for quick happy-path demo, while letting user multi-select any
      setSelectedChildIds(section.children.slice(0, 2).map((c) => c.childId));
    } else {
      setSelectedChildIds([]);
    }
  };

  const handleStep1Continue = () => {
    if (!carName || !carNumber || !activeSection) return;
    setExcludedUnitKeys([]);
    if (activeSection.children.length > 0) {
      setStep(2);
    } else {
      // Dynamic skip: Mother ID has no Child IDs -> go straight to Step 3 BOM display
      setStep(3);
    }
  };

  const toggleChildId = (childId: string) => {
    setExcludedUnitKeys([]);
    setSelectedChildIds((prev) =>
      prev.includes(childId)
        ? prev.filter((id) => id !== childId)
        : [...prev, childId]
    );
  };

  const consolidatedUnits = useMemo(() => {
    if (!activeSection) return [];
    return buildConsolidatedBomUnits(activeSection, selectedChildIds);
  }, [activeSection, selectedChildIds]);

  const includedUnits = useMemo(
    () =>
      consolidatedUnits.filter((u) => !excludedUnitKeys.includes(u.unitKey)),
    [consolidatedUnits, excludedUnitKeys]
  );

  const previewCodes = useMemo(() => {
    if (!activeSection || !carNumber || includedUnits.length === 0) return [];
    return previewBomTrackingCodes(
      carName,
      carNumber,
      activeSection.sectionName,
      includedUnits.length
    );
  }, [
    activeSection,
    carName,
    carNumber,
    includedUnits.length,
    previewBomTrackingCodes,
  ]);

  const codeByUnitKey = useMemo(() => {
    const map: Record<string, string> = {};
    includedUnits.forEach((u, idx) => {
      map[u.unitKey] = previewCodes[idx] ?? "";
    });
    return map;
  }, [includedUnits, previewCodes]);

  const toggleUnitIncluded = (unitKey: string) => {
    setExcludedUnitKeys((prev) =>
      prev.includes(unitKey)
        ? prev.filter((k) => k !== unitKey)
        : [...prev, unitKey]
    );
  };

  const handleDownloadPrinterCsv = () => {
    if (!activeSection || includedUnits.length === 0) return;
    const rows = [
      ["Part Number", "Part ID"],
      ...includedUnits.map((u) => [
        u.partNumber,
        codeByUnitKey[u.unitKey] || "",
      ]),
    ];
    const csvContent = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bom-print-${carName.toLowerCase()}-${carNumber}-mother-${activeSection.motherId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setFlashMessage(
      `Exported printer CSV (${includedUnits.length} rows: Part Number & Part ID)`,
      "info"
    );
  };

  const handleCreateTagsAndOpenLabels = () => {
    if (submittingRef.current || !activeSection || includedUnits.length === 0) {
      return;
    }
    submittingRef.current = true;
    const created = commitBomEntries({
      carName,
      carNumber,
      mainLocation: activeSection.sectionName,
      motherId: activeSection.motherId,
      items: includedUnits.map((u) => ({
        partNumber: u.partNumber,
        description: u.description,
        subLocation: u.subLocation,
        childId: u.childId,
      })),
    });

    if (created.length > 0) {
      setFlashMessage(
        `${created.length} BOM ${created.length === 1 ? "tag" : "tags"} created under Mother ID ${activeSection.motherId}`,
        "success"
      );
      router.push(
        `/labels?ids=${created.map((r) => encodeURIComponent(r.id)).join(",")}&bom=1`
      );
    } else {
      submittingRef.current = false;
    }
  };

  // =========================================================================
  // STEP 1: Car & Main Assembly Selection (Mother ID)
  // =========================================================================
  if (step === 1) {
    return (
      <AppShell
        title="Car & Main Assembly"
        subtitle="Select the Car and Main Section to link its Mother ID automatically."
        stepIndicator="1 of 3 · Car & Mother ID"
        stepProgress={1}
        stepCount={3}
        backHref="/add"
        focusedForm
      >
        <div className="space-y-4">
          {/* Car Name & Car Number */}
          <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5">
                Car name <span className="text-[#dc2626]">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["CHATEAU", "MANOR"] as const).map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => handleSwitchCarModel(model)}
                    className={`h-11 rounded border font-display font-bold text-sm transition ${
                      carName === model
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {model}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="bom-car-number"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1.5"
              >
                Car number <span className="text-[#dc2626]">*</span>
              </label>
              <select
                id="bom-car-number"
                value={carNumber}
                onChange={(e) => setCarNumber(e.target.value)}
                className="w-full h-11 px-3 rounded border border-slate-300 bg-white text-sm text-slate-900"
              >
                {availableCarNumbers.map((num) => (
                  <option key={num} value={num}>
                    {carName} {num}
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Main Section / Mother ID Selection */}
          <section className="rounded-lg bg-white border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor="mother-id-search"
                className="text-xs font-semibold uppercase tracking-wider text-slate-800"
              >
                Main section / Mother ID <span className="text-[#dc2626]">*</span>
              </label>
              <span className="text-xs text-slate-500">
                {carMotherSections.length} sections for {carName}
              </span>
            </div>
            <p className="text-xs text-slate-600 mb-3">
              Selecting a Main Section links its Mother ID automatically. Sections without Child IDs skip directly to the BOM.
            </p>

            <div className="relative mb-3">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="mother-id-search"
                type="search"
                value={sectionSearch}
                onChange={(e) => setSectionSearch(e.target.value)}
                placeholder="Search section or Mother ID (e.g. Bedroom A, 510, 206)..."
                className="w-full h-10 pl-9 pr-8 rounded bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
              />
              {sectionSearch && (
                <button
                  type="button"
                  onClick={() => setSectionSearch("")}
                  aria-label="Clear filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2 max-h-[24rem] overflow-y-auto pr-0.5">
              {filteredMotherSections.map((sec) => {
                const isSelected = sec.motherId === selectedMotherId;
                const childCount = sec.children.length;
                const directUnitCount = countPhysicalUnits(sec.directParts ?? []);

                return (
                  <button
                    key={`${sec.carName}-${sec.motherId}`}
                    type="button"
                    onClick={() => handleSelectMother(sec)}
                    className={`w-full text-left rounded-lg border p-3.5 transition flex items-start justify-between gap-3 ${
                      isSelected
                        ? "border-2 border-[#dc2626] bg-red-50/40"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-sm text-slate-900">
                          {sec.sectionName}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-slate-900 text-white tabular-nums">
                          Mother ID {sec.motherId}
                        </span>
                        <span className="text-xs font-medium text-slate-500 tabular-nums">
                          ({sec.sectionCode})
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">
                        {sec.sowTitle}
                      </div>
                      <div className="mt-2 flex items-center gap-2 flex-wrap">
                        {childCount > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                            <GitBranch className="w-3 h-3" />
                            <span>{childCount} Child IDs · Select sub-sections next</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <SkipForward className="w-3 h-3" />
                            <span>
                              No Child IDs · Skips directly to BOM ({directUnitCount} parts)
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-[#dc2626] border-[#dc2626] text-white"
                          : "border-slate-300 bg-white text-transparent"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}

              {filteredMotherSections.length === 0 && (
                <div className="py-6 text-center text-sm text-slate-500">
                  No sections matched &ldquo;{sectionSearch}&rdquo;.
                </div>
              )}
            </div>
          </section>

          {/* Linked Mother ID Summary */}
          {activeSection && (
            <div className="rounded-lg bg-slate-100 border border-slate-200 px-3.5 py-3 flex items-start gap-2.5">
              <Train className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-semibold uppercase tracking-wider text-slate-500">
                  Linked selection
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {carName} {carNumber} · {activeSection.sectionName} · Mother ID{" "}
                  {activeSection.motherId}
                </div>
                <div className="text-slate-600 mt-0.5">
                  {hasChildren
                    ? `Contains ${activeSection.children.length} Child IDs. Step 2 lets you multi-select sub-sections.`
                    : "Has no Child IDs. Continues straight to Step 3 (Consolidated BOM)."}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!carName || !carNumber || !activeSection}
            onClick={handleStep1Continue}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <span>
              {hasChildren
                ? `Select Child IDs under Mother ${activeSection?.motherId}`
                : `Skip to Consolidated BOM (Mother ${activeSection?.motherId})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </AppShell>
    );
  }

  // =========================================================================
  // STEP 2: Child IDs (Dynamic Multi-Select Screen)
  // =========================================================================
  if (step === 2 && activeSection) {
    const allChildIds = activeSection.children.map((c) => c.childId);
    const totalSelectedUnits = consolidatedUnits.length;

    return (
      <AppShell
        title="Select Child IDs"
        subtitle={`Choose the sub-sections to strip under ${activeSection.sectionName} (Mother ID ${activeSection.motherId}).`}
        stepIndicator="2 of 3 · Child IDs"
        stepProgress={2}
        stepCount={3}
        onBack={() => setStep(1)}
        focusedForm
      >
        <div className="space-y-4">
          {/* Context bar */}
          <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Train className="w-4 h-4 text-sky-700 shrink-0" />
              <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {carName} {carNumber} · {activeSection.sectionName} (Mother ID{" "}
                {activeSection.motherId})
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-bold uppercase tracking-wider text-[#dc2626] hover:underline shrink-0"
            >
              Change
            </button>
          </div>

          {/* Selection toolbar */}
          <div className="flex items-center justify-between gap-2 flex-wrap text-xs text-slate-700 px-0.5">
            <span className="font-semibold">
              {selectedChildIds.length} of {activeSection.children.length} Child IDs
              selected · {totalSelectedUnits}{" "}
              {totalSelectedUnits === 1 ? "BOM part" : "BOM parts"}
            </span>
            <div className="flex items-center gap-3">
              {activeSection.motherId === "510" && (
                <button
                  type="button"
                  onClick={() => {
                    setExcludedUnitKeys([]);
                    setSelectedChildIds(["108", "109", "110", "112"]);
                  }}
                  className="font-semibold text-sky-700 hover:underline"
                >
                  Select 108, 109, 110, 112
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setExcludedUnitKeys([]);
                  setSelectedChildIds(allChildIds);
                }}
                className="font-semibold text-slate-800 hover:underline"
              >
                Select all
              </button>
              {selectedChildIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setExcludedUnitKeys([]);
                    setSelectedChildIds([]);
                  }}
                  className="font-semibold text-[#dc2626] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Child ID Checkboxes */}
          <div className="flex flex-col gap-2.5">
            {activeSection.children.map((child) => {
              const checked = selectedChildIds.includes(child.childId);
              const unitCount = countPhysicalUnits(child.parts);

              return (
                <label
                  key={child.childId}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                    checked
                      ? "border-2 border-[#dc2626] bg-red-50/40"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleChildId(child.childId)}
                    className="mt-1 w-5 h-5 accent-red-600 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-slate-900 text-white tabular-nums">
                          Child ID {child.childId}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                          SOW {child.sowCode}
                        </span>
                      </div>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {unitCount} {unitCount === 1 ? "part" : "parts"}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-1">
                      {child.title}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 truncate">
                      {child.parts.map((p) => p.partNumber).join(" · ")}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <button
            type="button"
            disabled={selectedChildIds.length === 0}
            onClick={() => setStep(3)}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <span>
              Generate Consolidated BOM ({totalSelectedUnits}{" "}
              {totalSelectedUnits === 1 ? "part" : "parts"})
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </AppShell>
    );
  }

  // =========================================================================
  // STEP 3: Automated BOM Generation & Print
  // =========================================================================
  if (!activeSection) {
    return null;
  }

  return (
    <AppShell
      title="Consolidated BOM & Print"
      subtitle="Review the consolidated parts list, print the BOM sheet, or create & print all tag labels."
      stepIndicator="3 of 3 · Consolidated BOM"
      stepProgress={3}
      stepCount={3}
      onBack={() => setStep(hasChildren ? 2 : 1)}
      focusedForm
    >
      {/* Dynamic skip notice when Mother ID had no Child IDs */}
      {!hasChildren && (
        <div
          role="status"
          className="no-print mb-4 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-3 flex items-start gap-2.5 text-xs text-emerald-950"
        >
          <SkipForward className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">
              Skipped Step 2 (No Child IDs under Mother ID {activeSection.motherId})
            </div>
            <div className="text-emerald-800 mt-0.5">
              {activeSection.sectionName} links directly to its complete BOM without sub-section selection.
            </div>
          </div>
        </div>
      )}

      {/* Printable Consolidated BOM Sheet */}
      <section className="print-only-card rounded-lg bg-white border border-slate-300 p-4 sm:p-5 mb-4">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3.5 mb-3.5">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Project Sleeper · Stripping-P1 Consolidated BOM
            </div>
            <h2 className="font-display font-bold text-lg text-slate-900 mt-0.5">
              {carName} {carNumber} · {activeSection.sectionName} (Mother ID{" "}
              {activeSection.motherId})
            </h2>
            <div className="flex items-center gap-1.5 flex-wrap mt-1.5 text-xs text-slate-700">
              <Layers className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              {hasChildren ? (
                <span>
                  Selected Child IDs:{" "}
                  <strong className="tabular-nums">
                    {selectedChildIds.join(", ")}
                  </strong>
                </span>
              ) : (
                <span>
                  Direct Mother ID BOM:{" "}
                  <strong className="tabular-nums">
                    ID {activeSection.motherId} ({activeSection.sowTitle})
                  </strong>
                </span>
              )}
            </div>
          </div>

          <div className="no-print flex flex-col items-end gap-1.5 shrink-0">
            <span className="inline-flex items-center px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-bold tabular-nums">
              {includedUnits.length} of {consolidatedUnits.length} parts
            </span>
            <button
              type="button"
              onClick={() => setStep(hasChildren ? 2 : 1)}
              className="text-xs font-bold uppercase tracking-wider text-[#dc2626] hover:underline"
            >
              {hasChildren ? "Edit Child IDs" : "Change Mother ID"}
            </button>
          </div>
        </div>

        {/* Review toolbar (screen only) */}
        <div className="no-print flex items-center justify-between gap-2 mb-3 text-xs text-slate-600">
          <span>
            Uncheck any item not being removed in this pass. Each checked row receives its own Part ID.
          </span>
          {excludedUnitKeys.length > 0 && (
            <button
              type="button"
              onClick={() => setExcludedUnitKeys([])}
              className="font-semibold text-sky-700 hover:underline shrink-0"
            >
              Include all ({consolidatedUnits.length})
            </button>
          )}
        </div>

        {/* Consolidated BOM Table / Rows */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100 border-y border-slate-300 text-xs uppercase tracking-wider text-slate-700">
                <th className="no-print py-2.5 pl-2.5 pr-1 w-8">Use</th>
                <th className="py-2.5 px-2.5">Part Number</th>
                <th className="py-2.5 px-2.5">Description</th>
                <th className="py-2.5 px-2.5">Proposed Part ID</th>
                <th className="py-2.5 px-2.5">ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {consolidatedUnits.map((unit) => {
                const included = !excludedUnitKeys.includes(unit.unitKey);
                const proposedCode = codeByUnitKey[unit.unitKey];

                return (
                  <tr
                    key={unit.unitKey}
                    className={`${
                      !included ? "no-print opacity-45 bg-slate-50" : "bg-white"
                    }`}
                  >
                    <td className="no-print py-3 pl-2.5 pr-1 align-top">
                      <input
                        type="checkbox"
                        checked={included}
                        onChange={() => toggleUnitIncluded(unit.unitKey)}
                        aria-label={`Include ${unit.partNumber}`}
                        className="w-4 h-4 accent-red-600 mt-0.5 cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-2.5 align-top font-bold text-sky-900 tabular-nums whitespace-nowrap">
                      <div>{unit.partNumber}</div>
                      {unit.dnb === "UsedRepairReturn" && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                          P77 hint
                        </span>
                      )}
                      {unit.dnb === "Used" && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                          P22 hint
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2.5 align-top text-slate-900">
                      <div className="font-medium leading-snug">
                        {unit.description}
                      </div>
                      {unit.unitTotal > 1 && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Physical unit {unit.unitIndex} of {unit.unitTotal}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2.5 align-top font-display font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {included ? proposedCode : "Excluded"}
                    </td>
                    <td className="py-3 px-2.5 align-top whitespace-nowrap">
                      {unit.childId ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-sky-50 text-sky-900 border border-sky-200 text-xs font-semibold tabular-nums">
                          Child {unit.childId}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-300 text-xs font-semibold tabular-nums">
                          Mother {unit.motherId}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Primary & Print Actions */}
      <div className="no-print flex flex-col gap-2.5">
        <button
          type="button"
          disabled={includedUnits.length === 0}
          onClick={handleCreateTagsAndOpenLabels}
          className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition shadow-xs"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            Create {includedUnits.length}{" "}
            {includedUnits.length === 1 ? "tag" : "tags"} &amp; print QR labels
          </span>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={includedUnits.length === 0}
            onClick={() => window.print()}
            className="w-full rounded bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            <span>Print consolidated BOM list</span>
          </button>

          <button
            type="button"
            disabled={includedUnits.length === 0}
            onClick={handleDownloadPrinterCsv}
            className="w-full rounded bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4 text-sky-700" />
            <span>Export printer CSV (P/N &amp; ID)</span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
