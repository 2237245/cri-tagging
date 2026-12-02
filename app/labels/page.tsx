"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Download, Printer } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { IdentificationLabel } from "@/components/IdentificationLabel";
import { useDemoStore } from "@/lib/store";
import { formatOriginLocationOnly } from "@/lib/seeds";

function Labels() {
  const params = useSearchParams();
  const { records, setFlashMessage } = useDemoStore();
  const ids = Array.from(
    new Set((params.get("ids") ?? "").split(",").filter(Boolean))
  );
  const selected = ids.flatMap((id) => {
    const r = records.find((record) => record.id === id);
    return r ? [r] : [];
  });
  const [ready, setReady] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"labels" | "sheet">("labels");

  const onReady = useCallback(
    (id: string) =>
      setReady((prev) => (prev.includes(id) ? prev : [...prev, id])),
    []
  );

  const handleExportCsv = () => {
    if (!selected.length) return;
    const rows = [
      ["Part Number", "Part ID"],
      ...selected.map((record) => [
        record.contents[0]?.partNumber ?? "",
        record.code,
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tagging-print-list.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setFlashMessage(
      `Exported printer CSV (${selected.length} rows: Part Number & Part ID)`,
      "info"
    );
  };

  const labelsReady =
    viewMode === "sheet" ||
    (selected.length > 0 &&
      !selected.some((record) => !ready.includes(record.id)));

  const firstRecord = selected[0];

  return (
    <AppShell
      title="Print labels & BOM"
      subtitle={`${selected.length} ${
        selected.length === 1 ? "item" : "items"
      } · Pending validation`}
      backHref={params.get("bom") ? "/add/bom" : "/records"}
      focusedForm
    >
      <p className="no-print mb-4 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm font-semibold text-sky-900">
        Tags created. Print and attach the labels, or print the consolidated BOM sheet.
      </p>

      {selected.length > 0 && (
        <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded bg-slate-200/80 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("labels")}
              className={`px-3 py-1.5 rounded transition ${
                viewMode === "labels"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              QR tag labels ({selected.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("sheet")}
              className={`px-3 py-1.5 rounded transition ${
                viewMode === "sheet"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Consolidated BOM sheet
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800"
          >
            <Download className="w-3.5 h-3.5 text-sky-700" />
            <span>Export printer CSV (P/N &amp; ID)</span>
          </button>
        </div>
      )}

      <div className="no-print mb-4 flex flex-wrap gap-3 items-center">
        <button
          disabled={!selected.length || !labelsReady}
          onClick={() => window.print()}
          className="bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white rounded px-5 py-3 font-semibold text-sm inline-flex items-center gap-2"
        >
          <Printer className="w-4 h-4" />
          <span>
            {viewMode === "sheet"
              ? "Print BOM sheet"
              : `Print ${
                  selected.length > 1
                    ? `all ${selected.length} labels`
                    : "label"
                }`}
          </span>
        </button>
        <Link href="/records" className="text-sm font-semibold text-slate-700">
          View records
        </Link>
        <Link href="/add/bom" className="text-sm font-semibold text-slate-700">
          New BOM selection
        </Link>
      </div>

      {selected.length !== ids.length && (
        <p role="alert" className="no-print text-red-700 text-sm mb-4">
          Some labels are unavailable on this device.
        </p>
      )}
      {!selected.length && (
        <p className="text-sm text-slate-600">
          No labels selected. Generate a BOM to print its labels here.
        </p>
      )}

      {viewMode === "labels" ? (
        <div className="label-stack">
          {selected.map((record) => (
            <IdentificationLabel
              key={record.id}
              record={record}
              onReady={onReady}
            />
          ))}
        </div>
      ) : (
        selected.length > 0 && (
          <section className="print-only-card rounded-lg border border-slate-300 bg-white p-5">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
              Project Sleeper · Consolidated BOM Parts List
            </p>
            <h2 className="mb-1 text-xl font-bold text-slate-900">
              {firstRecord.origin.carName} {firstRecord.origin.carNumber} ·{" "}
              {firstRecord.origin.mainLocation}
              {firstRecord.origin.motherId
                ? ` (Mother ID ${firstRecord.origin.motherId})`
                : ""}
            </h2>
            <p className="mb-4 text-xs text-slate-600">
              {selected.length} consolidated{" "}
              {selected.length === 1 ? "part" : "parts"}
            </p>
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border-b border-slate-300 p-2.5">
                    Part Number
                  </th>
                  <th className="border-b border-slate-300 p-2.5">
                    Part ID (Tracking Code)
                  </th>
                  <th className="border-b border-slate-300 p-2.5">
                    Description
                  </th>
                  <th className="border-b border-slate-300 p-2.5">Origin / ID</th>
                </tr>
              </thead>
              <tbody>
                {selected.map((record) => (
                  <tr key={record.id}>
                    <td className="border-b border-slate-200 p-2.5 align-top font-bold text-sky-900 tabular-nums whitespace-nowrap">
                      {record.contents[0]?.partNumber || "Manual"}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 align-top font-display font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {record.code}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 align-top">
                      {record.contents[0]?.description}
                    </td>
                    <td className="border-b border-slate-200 p-2.5 align-top text-xs text-slate-700">
                      {formatOriginLocationOnly(record.origin)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )
      )}
    </AppShell>
  );
}

export default function BatchLabelsPage() {
  return (
    <Suspense fallback={null}>
      <Labels />
    </Suspense>
  );
}
