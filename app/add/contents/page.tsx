"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Trash2, Train } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { formatOriginSummary } from "@/lib/seeds";

export default function AddContentsViewPage() {
  const router = useRouter();
  const {
    activeDraft,
    getInitialOriginForNewEntry,
    startOrUpdateNewEntryDraft,
  } = useDemoStore();

  const existingNewDraft =
    activeDraft?.kind === "new-entry" ? activeDraft : null;
  const origin = existingNewDraft?.origin ?? getInitialOriginForNewEntry();
  const contents = existingNewDraft?.contents ?? [];

  const handleRemove = (id: string) => {
    startOrUpdateNewEntryDraft((prev) => ({
      ...prev,
      kind: "new-entry",
      recordType: prev?.recordType ?? "box",
      stage: "picker",
      origin: prev?.origin ?? origin,
      contents: (prev?.contents ?? []).filter((c) => c.id !== id),
      searchQuery: prev?.searchQuery ?? "",
    }));
  };

  return (
    <AppShell
      title="Selected box contents"
      subtitle={`${contents.length} ${
        contents.length === 1 ? "content entry" : "content entries"
      } in this unsaved box draft`}
      stepIndicator="2 of 4 · Contents"
      stepProgress={2}
      stepCount={4}
      backHref="/add/parts"
      backLabel="Back to catalogue"
      focusedForm
    >
      <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 flex items-center gap-2 mb-4">
        <Train className="w-4 h-4 text-slate-500 shrink-0" />
        <span className="text-xs sm:text-sm font-bold text-slate-900">
          {formatOriginSummary(origin)}
        </span>
      </div>

      {contents.length === 0 ? (
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center mb-4">
          <p className="text-sm text-slate-600">
            No box contents selected yet. Return to the catalogue to select
            parts.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 mb-5">
          {contents.map((entry) => (
            <div
              key={entry.id}
              className="rounded-lg bg-white border border-slate-200 p-3.5 flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-sky-800 tabular-nums">
                  {entry.partNumber || "Manual entry"}
                </div>
                <div className="text-sm font-semibold text-slate-900 mt-0.5">
                  {entry.description}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(entry.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-red-700 shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={() => router.push("/add/parts")}
          className="flex-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold py-3 px-4 text-sm"
        >
          Back to catalogue
        </button>
        <button
          type="button"
          disabled={contents.length === 0}
          onClick={() => router.push("/add/qa")}
          className="flex-1 rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2"
        >
          <span>Continue to QA report</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </AppShell>
  );
}
