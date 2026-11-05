"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  ListChecks,
  Plus,
  Search,
  Trash2,
  Train,
  X,
} from "lucide-react";
import {
  formatOriginSummary,
  makeCatalogueContent,
  makeManualContent,
} from "@/lib/seeds";
import { useDemoStore } from "@/lib/store";
import { CarNumber, ContentEntry, OriginSelection, RecordType } from "@/lib/types";

interface PartPickerProps {
  recordType: RecordType;
  origin: OriginSelection;
  contents: ContentEntry[];
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onContentsChange: (next: ContentEntry[]) => void;
  onChangeOrigin?: () => void;
  onOpenContentsView?: () => void;
  onOpenManualView?: () => void;
  onContinue: () => void;
  continueLabel: string;
  allowNewParts?: boolean;
}

export function PartPicker({
  recordType,
  origin,
  contents,
  searchQuery,
  onSearchQueryChange,
  onContentsChange,
  onChangeOrigin,
  onOpenContentsView,
  onOpenManualView,
  onContinue,
  continueLabel,
  allowNewParts = true,
}: PartPickerProps) {
  const { catalogueItems } = useDemoStore();
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);
  const [inlineContentsOpen, setInlineContentsOpen] = useState(false);
  const [inlineManualOpen, setInlineManualOpen] = useState(false);
  const [manualText, setManualText] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);

  const carNumber = (origin.carNumber || "8201") as CarNumber;
  const isBox = recordType === "box";
  const maxReached = isBox && contents.length >= 12;

  const carCatalogue = catalogueItems.filter((item) =>
    item.cars.includes(carNumber)
  );

  const q = searchQuery.trim().toLowerCase();
  const filteredCatalogue = carCatalogue.filter((item) => {
    if (!q) return true;
    return (
      item.partNumber.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });

  const isCatalogueSelected = (key: string) =>
    contents.some((c) => c.kind === "catalogue" && c.catalogueKey === key);

  const handleSelectCatalogueItem = (key: string) => {
    setDuplicateNotice(null);

    if (!isBox) {
      const entry = makeCatalogueContent(key);
      onContentsChange([entry]);
      return;
    }

    if (isCatalogueSelected(key)) {
      onContentsChange(contents.filter((c) => c.catalogueKey !== key));
      return;
    }

    if (contents.length >= 12) {
      return;
    }

    const entry = makeCatalogueContent(key);
    onContentsChange([...contents, entry]);
  };

  const handleRemoveEntry = (id: string) => {
    setDuplicateNotice(null);
    onContentsChange(contents.filter((c) => c.id !== id));
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError(null);
    setDuplicateNotice(null);
    const trimmed = manualText.trim();
    if (!trimmed) {
      setManualError("Enter a part description to continue.");
      return;
    }
    if (trimmed.length > 160) {
      setManualError("Part description must be 160 characters or fewer.");
      return;
    }

    if (!isBox) {
      onContentsChange([makeManualContent(trimmed, 1)]);
      setManualText("");
      setInlineManualOpen(false);
      return;
    }

    const duplicateManual = contents.some(
      (c) =>
        c.kind === "manual" &&
        c.description.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicateManual) {
      setDuplicateNotice(`Already in this box: "${trimmed}"`);
      return;
    }

    if (contents.length >= 12) {
      setManualError("This box already has the maximum of 12 content entries.");
      return;
    }

    onContentsChange([
      ...contents,
      makeManualContent(trimmed, contents.length + 1),
    ]);
    setManualText("");
    setInlineManualOpen(false);
  };

  // Dedicated view for selected box contents (S06-C)
  if (inlineContentsOpen) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg bg-white border border-slate-200 p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="font-display font-bold text-base text-slate-900">
                Selected box contents ({contents.length})
              </h2>
              <p className="text-xs text-slate-600">
                Removing a row only changes this unsaved box draft.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInlineContentsOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to catalogue
            </button>
          </div>

          {contents.length === 0 ? (
            <div className="py-6 text-center text-sm text-slate-500">
              No contents selected yet.
            </div>
          ) : (
            <div className="space-y-2">
              {contents.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded border border-slate-200 bg-slate-50 p-3 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-sky-800 tabular-nums">
                      {entry.partNumber || "Manual entry"}
                    </div>
                    <div className="text-sm font-medium text-slate-900 mt-0.5">
                      {entry.description}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveEntry(entry.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-red-700 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInlineContentsOpen(false)}
            className="flex-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold py-3 px-4 text-sm"
          >
            Back to catalogue
          </button>
          <button
            type="button"
            disabled={contents.length === 0}
            onClick={onContinue}
            className="flex-1 rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2"
          >
            <span>{continueLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Compact origin context summary */}
      <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Train className="w-4 h-4 text-slate-500 shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
            {formatOriginSummary(origin)}
          </span>
        </div>
        {onChangeOrigin && (
          <button
            type="button"
            onClick={onChangeOrigin}
            className="text-xs font-bold uppercase tracking-wider text-[#dc2626] hover:underline shrink-0"
          >
            Change
          </button>
        )}
      </div>

      {/* Persistent selected box bar */}
      {isBox && (
        <div className="rounded-lg bg-slate-900 text-white px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
            <ListChecks className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {contents.length} selected
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onOpenContentsView) {
                onOpenContentsView();
              } else {
                setInlineContentsOpen(true);
              }
            }}
            className="text-xs font-bold uppercase tracking-wider text-amber-300 hover:underline"
          >
            View contents
          </button>
        </div>
      )}

      {/* Duplicate or max limit feedback */}
      {duplicateNotice && (
        <div
          role="alert"
          className="rounded-lg bg-amber-50 border border-amber-300 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-amber-950"
        >
          <span className="font-semibold">{duplicateNotice}</span>
          {isBox && (
            <button
              type="button"
              onClick={() => {
                if (onOpenContentsView) {
                  onOpenContentsView();
                } else {
                  setInlineContentsOpen(true);
                }
              }}
              className="font-bold text-amber-900 underline shrink-0"
            >
              View selected item
            </button>
          )}
        </div>
      )}

      {maxReached && (
        <div
          role="status"
          className="rounded-lg bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs font-semibold text-amber-950"
        >
          Limit of 12 content entries per box reached. You can review your box or
          remove an entry in View contents.
        </div>
      )}

      {/* Individual manual selection banner if currently using manual entry */}
      {!isBox && contents[0]?.kind === "manual" && (
        <div className="rounded-lg bg-white border-2 border-[#dc2626] p-3.5 flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#dc2626]">
              Manual entry selected
            </div>
            <div className="text-sm font-semibold text-slate-900 mt-0.5">
              {contents[0].description}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Used for this record only. Selecting a catalogue part below replaces this manual description.
            </div>
          </div>
          <span className="w-6 h-6 rounded-full bg-[#dc2626] text-white flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </span>
        </div>
      )}

      {/* Search field */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <label
            htmlFor="part-search-input"
            className="text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Part number or description
          </label>
          <span className="text-xs font-medium text-slate-500">
            Parts for car {carNumber}
          </span>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="part-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Search part number or description..."
            className="w-full h-10 pl-9 pr-8 rounded bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626] focus:ring-1 focus:ring-[#dc2626]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* If individual has a selected catalogue item that is hidden by current search, show a quiet indicator */}
      {!isBox &&
        contents[0]?.kind === "catalogue" &&
        !filteredCatalogue.some((i) => i.key === contents[0].catalogueKey) && (
          <div className="rounded bg-slate-100 border border-slate-300 px-3 py-2 text-xs text-slate-800 flex items-center justify-between gap-2">
            <span>
              Selected:{" "}
              <strong className="tabular-nums">{contents[0].partNumber}</strong>{" "}
              — {contents[0].description}
            </span>
            <button
              type="button"
              onClick={() => onSearchQueryChange("")}
              className="text-[#dc2626] font-semibold hover:underline shrink-0"
            >
              Show selected
            </button>
          </div>
        )}

      {/* Catalogue results list */}
      {filteredCatalogue.length === 0 ? (
        <div className="rounded-lg bg-white border border-slate-200 p-5 text-center">
          <div className="text-sm font-semibold text-slate-900 mb-1">
            No catalogue parts matched &ldquo;{searchQuery}&rdquo;
          </div>
          <p className="text-xs text-slate-600 mb-3">
            {allowNewParts ? "Create a new CAD part number, clear the search, or enter a manual description." : "Try a different search or go back to change the origin."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onSearchQueryChange("")}
              className="px-3.5 py-2 rounded border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Clear search
            </button>
            {allowNewParts && <Link
              href={`/parts/new?returnTo=/add/parts${
                searchQuery.trim()
                  ? `&q=${encodeURIComponent(searchQuery.trim())}`
                  : ""
              }`}
              className="px-3.5 py-2 rounded bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Create part number</span>
            </Link>}
            {allowNewParts && <button
              type="button"
              onClick={() => {
                if (onOpenManualView) {
                  onOpenManualView();
                } else {
                  setInlineManualOpen(true);
                }
              }}
              className="px-3.5 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold hover:bg-[#b91c1c]"
            >
              Add manual
            </button>}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {filteredCatalogue.map((item) => {
            const selected = isCatalogueSelected(item.key);
            const hasExtra = item.fullDescription !== item.description;
            const showExpanded = selected || Boolean(expandedKeys[item.key]);

            return (
              <div
                key={item.key}
                className={`rounded-lg bg-white border transition p-3.5 ${
                  selected
                    ? "border-2 border-[#dc2626]"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectCatalogueItem(item.key)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-bold text-sm text-slate-900 tabular-nums">
                        {item.partNumber}
                      </span>
                      {item.isCustom && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-[10px] font-bold uppercase tracking-wider">
                          New part #
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-slate-800 mt-0.5">
                      {item.description}
                    </div>
                  </button>

                  {isBox ? <input
                    type="checkbox"
                    checked={selected}
                    disabled={maxReached && !selected}
                    onChange={() => handleSelectCatalogueItem(item.key)}
                    aria-label={`Select ${item.partNumber}`}
                    className="mt-1 w-5 h-5 accent-red-600 shrink-0"
                  /> : <button
                    type="button"
                    onClick={() => handleSelectCatalogueItem(item.key)}
                    aria-label={
                      selected
                        ? `${item.partNumber} selected`
                        : `Select ${item.partNumber}`
                    }
                    className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 mt-0.5 ${
                      selected
                        ? "bg-[#dc2626] border-[#dc2626] text-white"
                        : "border-slate-300 bg-white text-transparent hover:border-slate-400"
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>}
                </div>

                {showExpanded && hasExtra && (
                  <div className="mt-2.5 rounded bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700">
                    {item.fullDescription}
                  </div>
                )}

                {hasExtra && !selected && (
                  <div className="mt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedKeys((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline"
                    >
                      {expandedKeys[item.key] ? (
                        <>
                          <span>Hide full description</span>
                          <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          <span>Full description</span>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Manual description prompt or create part number (S06-M) */}
      {allowNewParts && <div className="rounded-lg bg-white border border-slate-200 p-3.5">
        {!inlineManualOpen ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-700">
              <span className="font-semibold text-slate-900">
                Cannot find the part?
              </span>{" "}
              Create a new CAD part number or enter a one-off description
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={`/parts/new?returnTo=/add/parts${
                  searchQuery.trim()
                    ? `&q=${encodeURIComponent(searchQuery.trim())}`
                    : ""
                }`}
                className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-xs font-bold uppercase tracking-wider text-white inline-flex items-center gap-1.5"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Create part #</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (onOpenManualView) {
                    onOpenManualView();
                  } else {
                    setInlineManualOpen(true);
                  }
                }}
                className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold uppercase tracking-wider text-[#dc2626]"
              >
                Add manual
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleManualSubmit} className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="manual-part-desc"
                className="text-xs font-semibold uppercase tracking-wider text-slate-800"
              >
                Part description *
              </label>
              <span className="text-[11px] text-slate-500">
                Used for this record only.
              </span>
            </div>
            <input
              id="manual-part-desc"
              type="text"
              maxLength={160}
              value={manualText}
              onChange={(e) => {
                setManualText(e.target.value);
                setManualError(null);
              }}
              placeholder="e.g., Roomette curtain bracket"
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#dc2626]"
            />
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>{manualError ? <span className="text-red-600 font-semibold">{manualError}</span> : "Up to 160 characters"}</span>
              <span>{manualText.length}/160</span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setInlineManualOpen(false);
                  setManualError(null);
                }}
                className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isBox ? "Add description" : "Use description"}</span>
              </button>
            </div>
          </form>
        )}
      </div>}

      {/* Primary Continue CTA */}
      <div className="pt-2">
        <button
          type="button"
          disabled={contents.length === 0}
          onClick={onContinue}
          className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
        >
          <span>{continueLabel}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
