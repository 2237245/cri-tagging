"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Search,
  Train,
  Warehouse,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  CARS_BY_MODEL,
  CATALOGUE_ITEMS,
  formatStorageAddress,
  ORIGIN_TREE,
  STORAGE_ADDRESSES,
} from "@/lib/seeds";
import { CarName } from "@/lib/types";

export default function ReferenceDataPage() {
  const [selectedModel, setSelectedModel] = useState<CarName>("CHATEAU");
  const [catQuery, setCatQuery] = useState("");
  const [expandedStorage, setExpandedStorage] = useState<
    Record<string, boolean>
  >({ Inside: true });

  const q = catQuery.trim().toLowerCase();
  const filteredCatalogue = CATALOGUE_ITEMS.filter((item) => {
    if (!q) return true;
    return (
      item.partNumber.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.fullDescription.toLowerCase().includes(q)
    );
  });

  const storageBySpace = {
    Inside: STORAGE_ADDRESSES.filter((s) => s.space === "Inside"),
    Outside: STORAGE_ADDRESSES.filter((s) => s.space === "Outside"),
    Container: STORAGE_ADDRESSES.filter((s) => s.space === "Container"),
  };

  return (
    <AppShell
      title="Reference data"
      subtitle="Read-only configuration choices preloaded for this demonstration."
      backHref="/"
    >
      {/* 1. Cars */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h2 className="font-display font-bold text-base text-slate-900">
            Cars
          </h2>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Project: Sleeper
          </span>
        </div>
        <p className="text-xs text-slate-600 mb-3">
          These car models and road numbers are preloaded for the demonstration.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(["CHATEAU", "MANOR"] as const).map((model) => (
            <div
              key={model}
              className="rounded border border-slate-200 bg-slate-50 p-3"
            >
              <div className="flex items-center gap-1.5 font-display font-bold text-sm text-slate-900">
                <Train className="w-4 h-4 text-sky-700" />
                <span>{model}</span>
              </div>
              <div className="text-xs text-slate-600 mt-1">
                Road numbers:{" "}
                <span className="font-semibold text-slate-900 tabular-nums">
                  {CARS_BY_MODEL[model].join(", ")}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Origins in car */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
          <h2 className="font-display font-bold text-base text-slate-900">
            Origins in car
          </h2>
          <div className="inline-flex rounded bg-slate-200/80 p-0.5 text-xs font-semibold">
            {(["CHATEAU", "MANOR"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setSelectedModel(m)}
                className={`px-2.5 py-1 rounded ${
                  selectedModel === m
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-600 mb-3">
          Preloaded location hierarchy for {selectedModel} cars. Sublocation and
          third level also allow &ldquo;Not specified&rdquo;.
        </p>

        <div className="divide-y divide-slate-200">
          {ORIGIN_TREE.map((node) => {
            const level3Values = node.level3BySubLocation
              ? Array.from(
                  new Set(Object.values(node.level3BySubLocation).flat())
                )
              : [];

            return (
              <div key={node.mainLocation} className="py-2.5 text-xs">
                <div className="font-bold text-slate-900 text-sm">
                  {node.mainLocation}
                </div>
                <div className="text-slate-600 mt-0.5">
                  <span className="font-semibold text-slate-700">
                    Sublocations:
                  </span>{" "}
                  {node.subLocations.join("; ")}
                </div>
                <div className="text-slate-500 mt-0.5">
                  <span className="font-semibold text-slate-700">
                    Third level:
                  </span>{" "}
                  {level3Values.length > 0
                    ? `${level3Values.join("; ")} (for either bed)`
                    : "None"}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Parts catalogue */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <h2 className="font-display font-bold text-base text-slate-900 mb-1">
          Parts catalogue
        </h2>
        <p className="text-xs text-slate-600 mb-3">
          Curated demonstration catalogue entries scoped by car number.
        </p>

        <div className="relative mb-3">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={catQuery}
            onChange={(e) => setCatQuery(e.target.value)}
            placeholder="Search catalogue part number or description..."
            className="w-full h-10 pl-9 pr-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
          />
        </div>

        <div className="space-y-2">
          {filteredCatalogue.map((item) => (
            <div
              key={item.key}
              className="rounded border border-slate-200 bg-slate-50 p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display font-bold text-sm text-sky-900 tabular-nums">
                  {item.partNumber}
                </span>
                <span className="px-2 py-0.5 rounded bg-white border border-slate-300 font-semibold text-slate-700">
                  Cars:{" "}
                  {item.cars.length === 4
                    ? "All four cars"
                    : item.cars.join(", ")}
                </span>
              </div>
              <div className="text-slate-900 font-medium mt-1">
                {item.description}
              </div>
              {item.fullDescription !== item.description && (
                <div className="text-slate-600 mt-1">
                  {item.fullDescription}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 4. Storage locations */}
      <section className="rounded-lg bg-white border border-slate-200 p-4">
        <h2 className="font-display font-bold text-base text-slate-900 mb-1">
          Storage locations
        </h2>
        <p className="text-xs text-slate-600 mb-3">
          Configured warehouse addresses in Building A preloaded for this
          demonstration.
        </p>

        <div className="space-y-2">
          {(["Inside", "Outside", "Container"] as const).map((sp) => {
            const list = storageBySpace[sp];
            const open = Boolean(expandedStorage[sp]);
            return (
              <div
                key={sp}
                className="rounded border border-slate-200 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedStorage((prev) => ({
                      ...prev,
                      [sp]: !prev[sp],
                    }))
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 flex items-center justify-between text-xs font-bold text-slate-900"
                >
                  <div className="flex items-center gap-2">
                    <Warehouse className="w-4 h-4 text-sky-700" />
                    <span>
                      Building A · {sp} ({list.length}{" "}
                      {list.length === 1 ? "address" : "addresses"})
                    </span>
                  </div>
                  {open ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {open && (
                  <div className="p-3 space-y-1.5 bg-white text-xs text-slate-800">
                    {list.map((addr) => (
                      <div
                        key={addr.key}
                        className="py-1 border-b last:border-b-0 border-slate-100 font-medium"
                      >
                        {formatStorageAddress(addr)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
