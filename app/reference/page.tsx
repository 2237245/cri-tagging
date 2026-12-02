"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  Search,
  Train,
  Warehouse,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import {
  CARS_BY_MODEL,
  formatStorageAddress,
  ORIGIN_TREE,
  STORAGE_ADDRESSES,
} from "@/lib/seeds";
import { getMotherSectionsForCar } from "@/lib/bom-hierarchy";
import { useDemoStore } from "@/lib/store";
import { CarName } from "@/lib/types";

export default function ReferenceDataPage() {
  const { catalogueItems, canReview, verifyCataloguePart, setFlashMessage } =
    useDemoStore();
  const [selectedModel, setSelectedModel] = useState<CarName>("CHATEAU");
  const [catQuery, setCatQuery] = useState("");
  const [expandedStorage, setExpandedStorage] = useState<
    Record<string, boolean>
  >({ Inside: true });

  const q = catQuery.trim().toLowerCase();
  const filteredCatalogue = catalogueItems.filter((item) => {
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

      {/* 2. Mother & Child IDs + Origins in car */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
          <h2 className="font-display font-bold text-base text-slate-900">
            Mother &amp; Child IDs ({selectedModel})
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
          Structured Mother IDs and associated Child IDs preloaded for {selectedModel} BOM generation.
        </p>

        <div className="divide-y divide-slate-200">
          {getMotherSectionsForCar(selectedModel).map((sec) => (
            <div key={`${sec.carName}-${sec.motherId}`} className="py-2.5 text-xs">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-slate-900 text-sm">
                  {sec.sectionName}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-bold tabular-nums">
                  Mother ID {sec.motherId}
                </span>
                <span className="text-slate-500 tabular-nums">
                  ({sec.sectionCode})
                </span>
              </div>
              <div className="text-slate-600 mt-1">
                {sec.children.length > 0 ? (
                  <>
                    <span className="font-semibold text-slate-700">
                      Child IDs ({sec.children.length}):
                    </span>{" "}
                    {sec.children
                      .map((c) => `${c.childId} (${c.title})`)
                      .join(" · ")}
                  </>
                ) : (
                  <span className="text-emerald-800 font-medium">
                    No Child IDs · Skips directly to consolidated BOM
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2b. Manual Origins in car */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
          <h2 className="font-display font-bold text-base text-slate-900">
            Manual tag locations
          </h2>
        </div>
        <p className="text-xs text-slate-600 mb-3">
          Location hierarchy used for manual single-part or box tagging.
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
        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
          <h2 className="font-display font-bold text-base text-slate-900">
            Parts catalogue ({catalogueItems.length})
          </h2>
          {canReview && <Link
            href="/parts/new?returnTo=/reference"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold transition"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>Create part number</span>
          </Link>}
        </div>
        <p className="text-xs text-slate-600 mb-3">
          Curated demonstration catalogue entries and any new part numbers
          created in this browser.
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
              className={`rounded border p-3 text-xs ${
                item.isCustom
                  ? "border-emerald-300 bg-emerald-50/40"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display font-bold text-sm text-sky-900 tabular-nums">
                    {item.partNumber}
                  </span>
                  {item.isCustom && (
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px] uppercase tracking-wider">
                      Created in demo
                    </span>
                  )}
                  {item.isCustom && (
                    <span
                      className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        item.verifiedBy
                          ? "bg-sky-100 text-sky-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {item.verifiedBy
                        ? `2nd-person verified (${item.verifiedBy})`
                        : "Pending 2nd-person check"}
                    </span>
                  )}
                </div>
                <span className="px-2 py-0.5 rounded bg-white border border-slate-300 font-semibold text-slate-700">
                  Cars:{" "}
                  {item.cars.length > 4
                    ? `${item.cars.length} cars`
                    : item.cars.join(", ")}
                </span>
              </div>
              <div className="text-slate-900 font-medium mt-1">
                {item.description}
              </div>
              {item.isCustom && (
                <div className="mt-2 pt-2 border-t border-emerald-200/70 flex items-center justify-between gap-2 flex-wrap text-[11px] text-slate-600">
                  <span>
                    UOM: <strong>{item.uom}</strong> · Class:{" "}
                    <strong>{item.classification}</strong> · Buyer:{" "}
                    <strong>{item.buyer}</strong> · DNB:{" "}
                    <strong>{item.dnbType}</strong>
                  </span>
                  {canReview && !item.verifiedBy && (
                    <button
                      type="button"
                      onClick={() => {
                        verifyCataloguePart(item.key);
                        setFlashMessage(
                          `Verified part number ${item.partNumber}`,
                          "success"
                        );
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verify part (2nd person)</span>
                    </button>
                  )}
                </div>
              )}
              {!item.isCustom && item.fullDescription !== item.description && (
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
