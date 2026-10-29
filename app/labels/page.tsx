"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { IdentificationLabel } from "@/components/IdentificationLabel";
import { useDemoStore } from "@/lib/store";

function Labels() {
  const params = useSearchParams();
  const { records } = useDemoStore();
  const ids = Array.from(new Set((params.get("ids") ?? "").split(",").filter(Boolean)));
  const selected = ids.flatMap((id) => { const r = records.find((record) => record.id === id); return r ? [r] : []; });
  const [ready, setReady] = useState<string[]>([]);
  const onReady = useCallback((id: string) => setReady((prev) => prev.includes(id) ? prev : [...prev, id]), []);
  return <AppShell title="Print labels" subtitle={`${selected.length} ${selected.length === 1 ? "label" : "labels"} · Pending validation`} backHref="/records" focusedForm>
    <p className="no-print mb-4 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm font-semibold text-sky-900">Tags created. Print and attach the labels.</p>
    <div className="no-print mb-4 flex flex-wrap gap-3 items-center">
      <button disabled={!selected.length || selected.some((record) => !ready.includes(record.id))} onClick={() => window.print()} className="bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white rounded px-5 py-3 font-semibold text-sm">Print {selected.length > 1 ? `all ${selected.length} labels` : "label"}</button>
      <Link href="/records" className="text-sm font-semibold text-slate-700">View records</Link>
      <Link href="/add" className="text-sm font-semibold text-slate-700">Stripping-P1</Link>
    </div>
    {selected.length !== ids.length && <p role="alert" className="no-print text-red-700 text-sm mb-4">Some labels are unavailable on this device.</p>}
    {!selected.length && <p className="text-sm text-slate-600">No labels selected. Create a list to print its labels here.</p>}
    <div className="label-stack">{selected.map((record) => <IdentificationLabel key={record.id} record={record} onReady={onReady} />)}</div>
  </AppShell>;
}

export default function BatchLabelsPage() { return <Suspense fallback={null}><Labels /></Suspense>; }
