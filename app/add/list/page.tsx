"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FilePlus2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { CARS_BY_MODEL, CATALOGUE_BY_KEY, makeCatalogueContent } from "@/lib/seeds";
import { CarName, ContentEntry, NewEntryDraft } from "@/lib/types";

export default function AddListPage() {
  const router = useRouter();
  const { activeDraft, catalogueItems, startOrUpdateNewEntryDraft } = useDemoStore();
  const [query, setQuery] = useState("");
  const draft: NewEntryDraft = activeDraft?.kind === "new-entry" && activeDraft.isList ? activeDraft : {
    kind: "new-entry", recordType: "individual", isList: true, stage: "list",
    origin: { carName: "", carNumber: "", mainLocation: "", subLocation: "", level3: "" }, contents: [],
  };
  const { contents, origin } = draft;
  const allCars = Object.entries(CARS_BY_MODEL).flatMap(([model, numbers]) => numbers.map((number) => ({ model, number })));
  const selectedItems = contents.map((entry) => CATALOGUE_BY_KEY[entry.catalogueKey!]).filter(Boolean);
  const sharedCars = allCars.filter(({ number }) => selectedItems.every((item) => item.cars.includes(number)));
  const shown = catalogueItems.filter((item) => (!origin.carNumber || item.cars.includes(origin.carNumber)) &&
    `${item.partNumber} ${item.description}`.toLowerCase().includes(query.trim().toLowerCase()));

  function updateSelection(next: ContentEntry[]) {
    const common = allCars.filter(({ number }) => next.every((entry) => CATALOGUE_BY_KEY[entry.catalogueKey!].cars.includes(number)));
    const auto = next.length && common.length === 1 ? common[0] : null;
    startOrUpdateNewEntryDraft(() => ({
      ...draft, stage: "list", contents: next,
      origin: auto ? { ...origin, carName: auto.model as CarName, carNumber: auto.number } : origin,
    }));
  }

  return <AppShell title="Add a list" subtitle="Select existing parts, then give them a shared place on the car." backHref="/add" focusedForm stepIndicator="1 of 4 · Parts" stepProgress={1} stepCount={4}>
    <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
      <label htmlFor="list-car" className="block text-sm font-bold mb-2">Car</label>
      <select id="list-car" value={origin.carNumber} onChange={(e) => {
        const car = allCars.find((c) => c.number === e.target.value);
        startOrUpdateNewEntryDraft(() => ({ ...draft, stage: "list", origin: {
          ...origin, carName: (car?.model ?? "") as CarName | "", carNumber: car?.number ?? "",
          mainLocation: "", subLocation: "", level3: "",
        }, contents: contents.filter((entry) => !car || CATALOGUE_BY_KEY[entry.catalogueKey!].cars.includes(car.number)) }));
      }} className="w-full rounded border border-slate-300 bg-white p-3 text-sm">
        <option value="">Choose a car for shared parts…</option>
        {sharedCars.map(({ model, number }) => <option key={number} value={number}>{model} {number}</option>)}
      </select>
      <p className="text-xs text-slate-500 mt-2">{origin.carNumber ? `Showing catalogue parts for ${origin.carName} ${origin.carNumber}.` : "The car fills itself when the selected parts share just one car. For parts used on several cars, choose it once here."}</p>
    </section>
    <div className="flex justify-between items-center mb-2">
      <label htmlFor="list-search" className="block text-sm font-bold">Find catalogue parts</label>
      <Link href={`/parts/new?returnTo=/add/list${query.trim() ? `&q=${encodeURIComponent(query.trim())}` : ""}`} className="inline-flex items-center gap-1 text-xs font-bold text-[#dc2626] hover:underline">
        <FilePlus2 className="w-3.5 h-3.5" />
        <span>Create part number</span>
      </Link>
    </div>
    <input id="list-search" type="search" placeholder="Part number or description" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full rounded border border-slate-300 bg-white p-3 text-sm mb-3" />
    <div className="flex justify-between items-center mb-3 text-xs text-slate-600">
      <span>{contents.length} selected · {shown.length} shown</span>
      {contents.length > 0 && <button onClick={() => updateSelection([])} className="font-semibold text-red-600">Clear selection</button>}
    </div>
    <div className="space-y-2 max-h-[26rem] overflow-y-auto rounded-lg mb-4">
      {shown.map((item) => {
        const checked = contents.some((entry) => entry.catalogueKey === item.key);
        const incompatible = !checked && selectedItems.length > 0 && !sharedCars.some(({ number }) => item.cars.includes(number));
        return <label key={item.key} className={`flex gap-3 items-start p-3.5 rounded-lg border ${checked ? "border-red-500 bg-red-50" : "border-slate-200 bg-white"} ${incompatible ? "opacity-50" : "cursor-pointer"}`}>
          <input type="checkbox" checked={checked} disabled={incompatible} onChange={() => updateSelection(checked ? contents.filter((entry) => entry.catalogueKey !== item.key) : [...contents, makeCatalogueContent(item.key)])} className="mt-1 w-5 h-5 accent-red-600 shrink-0" />
          <span><strong className="block text-sm text-sky-800">{item.partNumber}</strong><span className="block text-sm mt-1">{item.description}</span><span className="block text-xs text-slate-500 mt-1">{item.cars.length === 1 ? `Car ${item.cars[0]}` : `${item.cars.length} cars`}</span></span>
        </label>;
      })}
      {!shown.length && <p className="p-5 bg-white text-sm text-slate-600">No matching catalogue parts.</p>}
    </div>
    <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
      <h2 className="text-sm font-bold mb-3">How should these parts be tagged?</h2>
      <div className="grid grid-cols-2 gap-2">
        {(["individual", "box"] as const).map((type) => <button key={type} aria-pressed={draft.recordType === type} onClick={() => startOrUpdateNewEntryDraft(() => ({ ...draft, recordType: type }))} className={`p-3 rounded border text-left ${draft.recordType === type ? "bg-slate-900 border-slate-900 text-white" : "border-slate-300"}`}><strong className="block text-sm">{type === "individual" ? "Separate parts" : "One box"}</strong><span className="block text-xs mt-1">{type === "individual" ? "One label per part" : "One label for all contents"}</span></button>)}
      </div>
    </section>
    <button disabled={!contents.length || !origin.carNumber} onClick={() => {
      startOrUpdateNewEntryDraft(() => ({ ...draft, stage: "origin" }));
      router.push("/add/origin");
    }} className="w-full rounded bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white text-sm font-semibold p-3">Choose shared location</button>
  </AppShell>;
}
