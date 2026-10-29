"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Hash,
  Search,
  Sparkles,
  Train,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import {
  CARS_BY_MODEL,
  formatOriginSummary,
  makeCatalogueContent,
} from "@/lib/seeds";
import {
  formatCadPartNumber,
  getSectionSequenceInfo,
  PART_BUYER_OPTIONS,
  PART_CLASSIFICATION_OPTIONS,
  PART_SECTION_CODES,
  PART_SUFFIX_OPTIONS,
  PART_UOM_OPTIONS,
} from "@/lib/workflow";
import { MainLocation } from "@/lib/types";

function defaultSectionForLocation(loc?: MainLocation | ""): string {
  switch (loc) {
    case "Water Tank":
      return "380";
    case "Battery Box":
      return "490";
    case "Bedroom A":
    case "Double Berth 1":
    case "Roomette 1":
    case "Roomette 2":
    case "Roomette 7":
      return "220";
    default:
      return "380";
  }
}

export default function CreatePartNumberPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  const initialQuery = searchParams.get("q") ?? "";

  const {
    catalogueItems,
    activeDraft,
    role,
    createCataloguePart,
    startOrUpdateNewEntryDraft,
    setFlashMessage,
  } = useDemoStore();

  const existingNewDraft =
    activeDraft?.kind === "new-entry" ? activeDraft : null;
  const draftCarNumber = existingNewDraft?.origin.carNumber || "";

  // Step 1: Magic Search
  const [magicQuery, setMagicQuery] = useState(initialQuery);
  const [confirmedNotDuplicate, setConfirmedNotDuplicate] = useState(false);

  // Step 2: Part Number Builder (M - XXX - XXXX - Suffix)
  const [sectionCode, setSectionCode] = useState(() =>
    defaultSectionForLocation(existingNewDraft?.origin.mainLocation)
  );
  const seqInfo = useMemo(
    () => getSectionSequenceInfo(catalogueItems, sectionCode),
    [catalogueItems, sectionCode]
  );
  const [sequenceInput, setSequenceInput] = useState(seqInfo.nextSequence);
  const [suffix, setSuffix] = useState("-U");

  useEffect(() => {
    setSequenceInput(seqInfo.nextSequence);
  }, [seqInfo.nextSequence]);

  // Step 3: Core Inventory & Procurement fields
  const [description, setDescription] = useState(initialQuery);
  const [oemOrSupplierRef, setOemOrSupplierRef] = useState("");
  const [uom, setUom] = useState("Each");
  const [classification, setClassification] = useState("Metal & Weldments");
  const [buyer, setBuyer] = useState("CM");
  const [carScope, setCarScope] = useState<
    "all" | "chateau" | "manor" | "draft-car"
  >(draftCarNumber ? "all" : "all");
  const [error, setError] = useState<string | null>(null);

  const selectedSuffixObj =
    PART_SUFFIX_OPTIONS.find((s) => s.suffix === suffix) ??
    PART_SUFFIX_OPTIONS[0];
  const selectedSectionObj =
    PART_SECTION_CODES.find((s) => s.code === sectionCode) ??
    PART_SECTION_CODES[0];

  const generatedPartNumber = useMemo(
    () => formatCadPartNumber(sectionCode, sequenceInput || "0001", suffix),
    [sectionCode, sequenceInput, suffix]
  );

  const exactDuplicateItem = useMemo(
    () =>
      catalogueItems.find(
        (item) =>
          item.partNumber.trim().toUpperCase() ===
          generatedPartNumber.trim().toUpperCase()
      ),
    [catalogueItems, generatedPartNumber]
  );

  // A few aliases demonstrate the idea; this is not an AI search service.
  const normalizeDemoSearch = (value: string) => value.toLowerCase()
    .replace(/\bstainless(?:\s+steel)?\b/g, "sst").replace(/valev/g, "valve")
    .replace(/[^a-z0-9]+/g, " ").trim();
  const findPossibleParts = (value: string) => {
    const words = normalizeDemoSearch(value).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return catalogueItems.filter((item) => {
      const text = normalizeDemoSearch(`${item.partNumber} ${item.description}`);
      return words.every((word) => text.includes(word));
    }).slice(0, 5);
  };
  const magicMatches = findPossibleParts(magicQuery);
  const descriptionMatches = findPossibleParts(description);

  const allCarsList = useMemo(
    () => [
      ...CARS_BY_MODEL.CHATEAU,
      ...CARS_BY_MODEL.MANOR,
    ],
    []
  );

  const resolvedCars = useMemo(() => {
    if (carScope === "draft-car" && draftCarNumber) {
      return [draftCarNumber];
    }
    if (carScope === "chateau") {
      return [...CARS_BY_MODEL.CHATEAU];
    }
    if (carScope === "manor") {
      return [...CARS_BY_MODEL.MANOR];
    }
    return allCarsList;
  }, [allCarsList, carScope, draftCarNumber]);

  const handleUseExistingPart = (key: string, partNumber: string) => {
    if (returnTo === "/add/parts" && existingNewDraft) {
      const entry = makeCatalogueContent(key);
      const isBox = existingNewDraft.recordType === "box";
      startOrUpdateNewEntryDraft((prev) => {
        const base = prev ?? existingNewDraft;
        const alreadyIn = base.contents.some((c) => c.catalogueKey === key);
        const nextContents = isBox
          ? alreadyIn
            ? base.contents
            : [...base.contents, entry]
          : [entry];
        return {
          ...base,
          stage: "picker",
          contents: nextContents,
        };
      });
      setFlashMessage(`Selected existing part ${partNumber}`, "info");
      router.push("/add/parts");
      return;
    }

    if (returnTo === "/add/list" && existingNewDraft) {
      const entry = makeCatalogueContent(key);
      startOrUpdateNewEntryDraft((prev) => {
        const base = prev ?? existingNewDraft;
        const alreadyIn = base.contents.some((c) => c.catalogueKey === key);
        return {
          ...base,
          stage: "list",
          contents: alreadyIn ? base.contents : [...base.contents, entry],
        };
      });
      setFlashMessage(`Added existing part ${partNumber} to list`, "info");
      router.push("/add/list");
      return;
    }

    router.push("/reference");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanSeq = sequenceInput.trim().replace(/\D/g, "");
    if (!cleanSeq || parseInt(cleanSeq, 10) <= 0) {
      setError("Enter a valid 4-digit sequential number (0001–9999).");
      return;
    }

    if (exactDuplicateItem) {
      setError(
        `Part number ${generatedPartNumber} already exists (${exactDuplicateItem.description}). Use the next sequential number ${seqInfo.nextSequence}.`
      );
      return;
    }

    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setError(
        "Enter a clear part description so engineering and procurement can identify the component."
      );
      return;
    }

    if ((magicMatches.length > 0 || descriptionMatches.length > 0) && !confirmedNotDuplicate) {
      setError(
        "Review the possible existing parts and confirm if you still need a new part number."
      );
      return;
    }

    const suffixTag =
      suffix === "-U"
        ? " (Used)"
        : suffix === "-URR"
        ? " (Used repair and return)"
        : suffix === "-R"
        ? " (Reused)"
        : suffix === "-RR"
        ? " (Repair and Return)"
        : suffix === "-P22"
        ? " (Recon)"
        : "";

    const refSegment = oemOrSupplierRef.trim()
      ? ` — ${oemOrSupplierRef.trim()}`
      : "";
    const hasSuffixTagAlready =
      suffixTag &&
      trimmedDesc.toLowerCase().includes(suffixTag.trim().toLowerCase());
    const finalDescription = `${trimmedDesc}${refSegment}${
      hasSuffixTagAlready ? "" : suffixTag
    }`;

    const created = createCataloguePart({
      partNumber: generatedPartNumber,
      description: finalDescription,
      fullDescription: `${finalDescription} · UOM: ${uom} · Class: ${classification} · Buyer: ${buyer} · DNB: ${selectedSuffixObj.dnb}`,
      cars: resolvedCars,
      sectionCode,
      suffix,
      uom,
      buyer,
      classification,
      dnbType: selectedSuffixObj.dnb,
    });

    if (!created) {
      setError("Could not create part number because it already exists.");
      return;
    }

    if (returnTo === "/add/parts" && existingNewDraft) {
      const entry = makeCatalogueContent(created.key);
      const isBox = existingNewDraft.recordType === "box";
      startOrUpdateNewEntryDraft((prev) => {
        const base = prev ?? existingNewDraft;
        return {
          ...base,
          stage: "picker",
          searchQuery: "",
          contents: isBox ? [...base.contents, entry] : [entry],
        };
      });
      setFlashMessage(
        `Created ${created.partNumber} and selected it for this tag`,
        "success"
      );
      router.push("/add/parts");
      return;
    }

    if (returnTo === "/add/list" && existingNewDraft) {
      const entry = makeCatalogueContent(created.key);
      startOrUpdateNewEntryDraft((prev) => {
        const base = prev ?? existingNewDraft;
        return {
          ...base,
          stage: "list",
          contents: [...base.contents, entry],
        };
      });
      setFlashMessage(
        `Created ${created.partNumber} and added it to your list`,
        "success"
      );
      router.push("/add/list");
      return;
    }

    setFlashMessage(
      `Created part number ${created.partNumber} · Added to demo catalogue`,
      "success"
    );
    router.push(returnTo || "/reference");
  };

  const renderSuggestions = (matches: typeof catalogueItems) => (
    <div className="rounded-lg border border-amber-300 bg-amber-50/70 p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-amber-950">Possible existing parts</h3>
        <span className="rounded bg-white px-2 py-1 text-[11px] font-semibold text-amber-800">Demo suggestions</span>
      </div>
      <div className="space-y-2">{matches.map((item) => (
        <div key={item.key} className="flex items-start justify-between gap-3 rounded border border-amber-200 bg-white p-3 text-xs">
          <div><div className="font-bold text-sky-900">{item.partNumber}</div><p className="mt-1 text-slate-700">{item.description}</p></div>
          <button type="button" onClick={() => handleUseExistingPart(item.key, item.partNumber)} className="shrink-0 rounded bg-slate-900 px-3 py-2 font-semibold text-white">{returnTo ? "Use existing" : "View catalogue"}</button>
        </div>
      ))}</div>
      <label className="flex cursor-pointer items-start gap-2 text-xs font-semibold text-amber-950">
        <input type="checkbox" checked={confirmedNotDuplicate} onChange={(e) => setConfirmedNotDuplicate(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-red-600" />
        I reviewed these suggestions and still want to create a new part number.
      </label>
    </div>
  );

  const backHref = returnTo || "/";

  return (
    <AppShell
      title="Create a part number"
      subtitle="Check existing parts first (Magic Search), then build the next sequential CAD part number."
      backHref={backHref}
      focusedForm
    >
      {/* Context banner when opened from an active tagging draft */}
      {returnTo && existingNewDraft && (
        <div className="mb-4 rounded-lg bg-sky-50 border border-sky-200 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-sky-950">
          <div className="flex items-center gap-2 min-w-0">
            <Train className="w-4 h-4 text-sky-700 shrink-0" />
            <span className="truncate">
              <strong>Tagging draft:</strong>{" "}
              {formatOriginSummary(existingNewDraft.origin)} · Creating a part
              here selects it automatically.
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* STEP 1: MAGIC SEARCH */}
        <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#dc2626]">
                Step 1 of 3 · Avoid duplicates
              </span>
              <h2 className="font-display font-bold text-base text-slate-900 mt-0.5">
                Magic Search (check the demo catalogue first)
              </h2>
            </div>
            <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 shrink-0">
              {catalogueItems.length} parts in catalogue
            </span>
          </div>

          <p className="text-xs text-slate-600">
            Search keywords, VIA / OEM references, or part numbers across the
            catalogue to verify the component does not already have a CAD part
            number.
          </p>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="magic-search-input"
              type="search"
              value={magicQuery}
              onChange={(e) => {
                const val = e.target.value;
                setMagicQuery(val);
                setConfirmedNotDuplicate(false);
                if (!description.trim() || description === magicQuery) {
                  setDescription(val);
                }
              }}
              placeholder="e.g., curtain bracket, brake valve, WABCO, M-380..."
              className="w-full h-10 pl-9 pr-8 rounded bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626]"
            />
            {magicQuery && (
              <button
                type="button"
                onClick={() => setMagicQuery("")}
                aria-label="Clear Magic Search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Try an example:</span>
            {["stainless", "stainless steel valve", "valev"].map((example) => <button key={example} type="button" onClick={() => { setMagicQuery(example); setConfirmedNotDuplicate(false); }} className="rounded border border-slate-300 bg-white px-2 py-1 font-semibold text-sky-800 hover:bg-sky-50">{example}</button>)}
          </div>

          {magicQuery.trim() !== "" && (
            <div className="space-y-2 pt-1">
              {magicMatches.length === 0 ? (
                <div className="rounded bg-emerald-50 border border-emerald-200 px-3 py-2.5 flex items-center justify-between gap-2 text-xs text-emerald-950">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      No matches found in this demo catalogue for &ldquo;{magicQuery.trim()}&rdquo;.
                    </span>
                  </div>
                  {description.trim() !== magicQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => setDescription(magicQuery.trim())}
                      className="font-bold underline text-emerald-900 shrink-0"
                    >
                      Use as description
                    </button>
                  )}
                </div>
              ) : (
                renderSuggestions(magicMatches)
              )}
            </div>
          )}
        </section>

        {/* STEP 2: PART NUMBER BUILDER */}
        <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#dc2626]">
              Step 2 of 3 · Passenger numbering system
            </span>
            <h2 className="font-display font-bold text-base text-slate-900 mt-0.5">
              Build CAD part number (M-XXX-XXXX)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Choose the 3-digit train section and lifecycle suffix. The next
              available 4-digit sequence number is assigned automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Prefix */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Prefix
              </label>
              <div className="h-10 px-3 rounded bg-slate-100 border border-slate-300 flex items-center justify-between text-sm font-bold text-slate-800">
                <span>M</span>
                <span className="text-[11px] font-normal text-slate-500">
                  Material
                </span>
              </div>
            </div>

            {/* Section Code (XXX) */}
            <div className="sm:col-span-2">
              <label
                htmlFor="pn-section-code"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
              >
                Section code (XXX) <span className="text-[#dc2626]">*</span>
              </label>
              <select
                id="pn-section-code"
                value={sectionCode}
                onChange={(e) => setSectionCode(e.target.value)}
                className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#dc2626]"
              >
                {PART_SECTION_CODES.map((sec) => (
                  <option key={sec.code} value={sec.code}>
                    {sec.code} — {sec.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Sequential 4-digit number */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label
                htmlFor="pn-sequence-input"
                className="text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                Sequential number (0001–9999){" "}
                <span className="text-[#dc2626]">*</span>
              </label>
              <span className="text-xs text-slate-600">
                {seqInfo.latestPartNumber ? (
                  <>
                    Latest in <strong>{sectionCode}</strong>:{" "}
                    <span className="font-mono font-bold text-slate-800">
                      {seqInfo.latestPartNumber}
                    </span>
                  </>
                ) : (
                  <>
                    No parts in section <strong>{sectionCode}</strong> yet
                    (starts at 0001)
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                id="pn-sequence-input"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={sequenceInput}
                onChange={(e) => {
                  setSequenceInput(e.target.value.replace(/\D/g, ""));
                  setError(null);
                }}
                className="w-32 h-10 px-3 rounded bg-white border border-slate-300 font-mono font-bold text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#dc2626]"
              />
              {sequenceInput !== seqInfo.nextSequence && (
                <button
                  type="button"
                  onClick={() => setSequenceInput(seqInfo.nextSequence)}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#dc2626]" />
                  <span>Use next ({seqInfo.nextSequence})</span>
                </button>
              )}
              <span className="text-xs text-slate-500">
                Auto-assigned next available sequence in {selectedSectionObj.code}{" "}
                ({selectedSectionObj.label}).
              </span>
            </div>
          </div>

          {/* Suffix / Lifecycle Status */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Lifecycle suffix &amp; DNB status
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PART_SUFFIX_OPTIONS.map((opt) => {
                const active = suffix === opt.suffix;
                return (
                  <button
                    key={opt.suffix || "none"}
                    type="button"
                    onClick={() => setSuffix(opt.suffix)}
                    className={`text-left rounded-lg border p-3 flex items-start justify-between gap-2 transition ${
                      active
                        ? "border-2 border-[#dc2626] bg-red-50/30"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="font-display font-bold text-xs sm:text-sm text-slate-900">
                        {opt.shortLabel}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        DNB: <strong>{opt.dnb}</strong>
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                        active
                          ? "bg-[#dc2626] border-[#dc2626] text-white"
                          : "border-slate-300 bg-white text-transparent"
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Generated Part Number Preview */}
          <div
            className={`rounded-lg border p-3.5 ${
              exactDuplicateItem
                ? "bg-red-50 border-red-300 text-red-950"
                : "bg-slate-900 border-slate-900 text-white"
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <div
                  className={`text-[11px] font-semibold uppercase tracking-wider ${
                    exactDuplicateItem ? "text-red-700" : "text-slate-400"
                  }`}
                >
                  Generated CAD Part Number
                </div>
                <div className="font-display font-bold text-xl sm:text-2xl tracking-tight tabular-nums mt-0.5">
                  {generatedPartNumber}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2.5 py-1 rounded text-xs font-bold ${
                    exactDuplicateItem
                      ? "bg-red-200 text-red-900"
                      : "bg-white/15 text-white"
                  }`}
                >
                  DNB: {selectedSuffixObj.dnb}
                </span>
              </div>
            </div>
            <p
              className={`text-xs mt-2 ${
                exactDuplicateItem ? "text-red-800 font-semibold" : "text-slate-300"
              }`}
            >
              {exactDuplicateItem
                ? `Duplicate warning: ${generatedPartNumber} is already assigned to "${exactDuplicateItem.description}".`
                : selectedSuffixObj.routeHint}
            </p>
          </div>
        </section>

        {/* STEP 3: CORE INVENTORY & PROCUREMENT INFORMATION */}
        <section className="rounded-lg bg-white border border-slate-200 p-4 space-y-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#dc2626]">
              Step 3 of 3 · Core inventory form fields
            </span>
            <h2 className="font-display font-bold text-base text-slate-900 mt-0.5">
              Complete part &amp; procurement details
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Provide a clear description and the required inventory fields from
              CAD&rsquo;s New Part form.
            </p>
          </div>

          {/* Part Description */}
          <div>
            <label
              htmlFor="pn-description"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
            >
              Part description <span className="text-[#dc2626]">*</span>
            </label>
            <input
              id="pn-description"
              type="text"
              maxLength={160}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setConfirmedNotDuplicate(false);
                setError(null);
              }}
              placeholder="e.g., ROOMETTE CURTAIN BRACKET, UPPER WINDOW, SST, 4 X 2 IN"
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#dc2626]"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Rule: include part name, size/material specification, and location
              context (not just &ldquo;Washer, 1/4&rdquo;).
            </p>
          </div>

          {descriptionMatches.length > 0 && renderSuggestions(descriptionMatches)}

          {/* OEM / VIA / Supplier reference (optional enhancement from Slide 3) */}
          <div>
            <label
              htmlFor="pn-oem-ref"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
            >
              VIA / OEM / supplier reference{" "}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="pn-oem-ref"
              type="text"
              maxLength={80}
              value={oemOrSupplierRef}
              onChange={(e) => setOemOrSupplierRef(e.target.value)}
              placeholder="e.g., VIA #44120, WABCO #579453, or Fastenal #72781"
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#dc2626]"
            />
          </div>

          {/* UOM, Classification, Buyer */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="pn-uom"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
              >
                Unit of measure (UOM)
              </label>
              <select
                id="pn-uom"
                value={uom}
                onChange={(e) => setUom(e.target.value)}
                className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
              >
                {PART_UOM_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="pn-classification"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
              >
                Classification
              </label>
              <select
                id="pn-classification"
                value={classification}
                onChange={(e) => setClassification(e.target.value)}
                className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
              >
                {PART_CLASSIFICATION_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="pn-buyer"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
              >
                Buyer code
              </label>
              <select
                id="pn-buyer"
                value={buyer}
                onChange={(e) => setBuyer(e.target.value)}
                className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
              >
                {PART_BUYER_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    Buyer {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Applicable Cars */}
          <div>
            <label
              htmlFor="pn-car-scope"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
            >
              Applicable cars in demo catalogue
            </label>
            <select
              id="pn-car-scope"
              value={carScope}
              onChange={(e) =>
                setCarScope(
                  e.target.value as "all" | "chateau" | "manor" | "draft-car"
                )
              }
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
            >
              <option value="all">
                All Sleeper cars — Château &amp; Manor ({allCarsList.length}{" "}
                cars)
              </option>
              <option value="chateau">
                Château cars only ({CARS_BY_MODEL.CHATEAU.length} cars)
              </option>
              <option value="manor">
                Manor cars only ({CARS_BY_MODEL.MANOR.length} cars)
              </option>
              {draftCarNumber && (
                <option value="draft-car">
                  Car {draftCarNumber} only (current draft car)
                </option>
              )}
            </select>
          </div>

          {/* Second-person verification note from Mohammad's procedure */}
          <div className="rounded bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex items-start gap-2">
            <Hash className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900">
                Second-person verification:
              </strong>{" "}
              New part numbers are immediately available in this browser&rsquo;s
              catalogue (created by <strong>{role}</strong>) and flagged for
              second-person verification under{" "}
              <strong>Reference data &rarr; Parts catalogue</strong>.
            </div>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 border border-red-300 p-3.5 flex items-start gap-2.5 text-xs font-semibold text-red-900"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => router.push(backHref)}
            className="px-4 py-3 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={Boolean(exactDuplicateItem)}
            className="flex-1 rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <span>
              {returnTo === "/add/parts"
                ? `Create ${generatedPartNumber} & select for tag`
                : returnTo === "/add/list"
                ? `Create ${generatedPartNumber} & add to list`
                : `Create part number ${generatedPartNumber}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </AppShell>
  );
}
