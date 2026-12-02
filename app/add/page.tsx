"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, ChevronRight, Layers, Tag, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { ContentEntry, RecordType } from "@/lib/types";

export default function AddChooseTypePage() {
  const router = useRouter();
  const {
    activeDraft,
    getInitialOriginForNewEntry,
    startOrUpdateNewEntryDraft,
  } = useDemoStore();

  const existingNewDraft =
    activeDraft?.kind === "new-entry" ? activeDraft : null;

  const [undoSnapshot, setUndoSnapshot] = useState<{
    recordType: RecordType;
    contents: ContentEntry[];
  } | null>(null);

  const handleSelectType = (chosenType: RecordType) => {
    const initialOrigin = existingNewDraft?.origin ?? getInitialOriginForNewEntry();
    const prevType = existingNewDraft?.recordType;
    const prevContents = existingNewDraft?.contents ?? [];

    // Spec A2: If Marc changes Individual to Box, or Box to Individual, keep car and origin
    // but clear incompatible part/content selections, with an Undo option.
    const typeChanged = Boolean(prevType && prevType !== chosenType);
    const hasContentsToClear = typeChanged && prevContents.length > 0;

    if (hasContentsToClear && prevType) {
      setUndoSnapshot({
        recordType: prevType,
        contents: prevContents,
      });
      startOrUpdateNewEntryDraft(() => ({
        kind: "new-entry",
        recordType: chosenType,
        stage: "origin",
        origin: initialOrigin,
        contents: [],
        searchQuery: "",
      }));
      return;
    }

    startOrUpdateNewEntryDraft(() => ({
      kind: "new-entry",
      recordType: chosenType,
      stage: "origin",
      origin: initialOrigin,
      contents: typeChanged ? [] : prevContents,
      searchQuery: existingNewDraft?.searchQuery ?? "",
    }));

    router.push("/add/origin");
  };

  const handleUndoTypeChange = () => {
    if (!undoSnapshot) return;
    const initialOrigin =
      existingNewDraft?.origin ?? getInitialOriginForNewEntry();
    startOrUpdateNewEntryDraft(() => ({
      kind: "new-entry",
      recordType: undoSnapshot.recordType,
      stage: "origin",
      origin: initialOrigin,
      contents: undoSnapshot.contents,
      searchQuery: existingNewDraft?.searchQuery ?? "",
    }));
    setUndoSnapshot(null);
  };

  return (
    <AppShell
      title="What are you identifying?"
      subtitle="Generate a consolidated BOM from Mother / Child IDs, or tag a box or single part."
      backHref="/"
      focusedForm
    >
      {undoSnapshot && (
        <div
          role="status"
          className="mb-4 rounded-lg bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 flex items-center justify-between gap-3"
        >
          <div>
            <div className="font-semibold">
              Switched to{" "}
              {existingNewDraft?.recordType === "box"
                ? "Box"
                : "Individual part"}
              . Previous selection was cleared.
            </div>
            <div className="text-amber-800 mt-0.5">
              Car and origin were kept.
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleUndoTypeChange}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-amber-400 bg-white font-semibold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              onClick={() => router.push("/add/origin")}
              className="px-3 py-1.5 rounded bg-[#dc2626] text-white font-semibold"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => {
            router.push("/add/bom");
          }}
          className="w-full text-left rounded-lg bg-white hover:bg-red-50/40 border-2 border-[#dc2626] p-4 flex items-center justify-between gap-3 shadow-xs transition"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5 text-[#dc2626]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-base text-slate-900">
                  BOM by Mother / Child ID
                </span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-red-100 text-[#dc2626]">
                  Structured BOM
                </span>
              </div>
              <div className="text-sm text-slate-600 mt-0.5">
                Select Car &amp; Mother ID, choose Child IDs if applicable, and print the consolidated BOM &amp; tags.
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#dc2626] shrink-0" />
        </button>
        <button
          type="button"
          onClick={() => handleSelectType("individual")}
          className={`w-full text-left rounded-lg bg-white hover:bg-slate-50 border p-4 flex items-center justify-between gap-3 transition ${
            existingNewDraft?.recordType === "individual"
              ? "border-2 border-[#dc2626]"
              : "border-slate-200"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
              <Tag className="w-5 h-5 text-[#dc2626]" />
            </div>
            <div>
              <div className="font-display font-bold text-base text-slate-900">
                Individual part
              </div>
              <div className="text-sm text-slate-600 mt-0.5">
                Give one component its own tracking label.
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => handleSelectType("box")}
          className={`w-full text-left rounded-lg bg-white hover:bg-slate-50 border p-4 flex items-center justify-between gap-3 transition ${
            existingNewDraft?.recordType === "box"
              ? "border-2 border-[#dc2626]"
              : "border-slate-200"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
              <Box className="w-5 h-5 text-sky-700" />
            </div>
            <div>
              <div className="font-display font-bold text-base text-slate-900">
                Box
              </div>
              <div className="text-sm text-slate-600 mt-0.5">
                Record several contents under one box label.
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>
      </div>
    </AppShell>
  );
}
