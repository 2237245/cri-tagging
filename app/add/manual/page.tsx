"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Train } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { formatOriginSummary, makeManualContent } from "@/lib/seeds";

export default function AddManualPage() {
  const router = useRouter();
  const {
    activeDraft,
    getInitialOriginForNewEntry,
    startOrUpdateNewEntryDraft,
  } = useDemoStore();

  const existingNewDraft =
    activeDraft?.kind === "new-entry" ? activeDraft : null;
  const recordType = existingNewDraft?.recordType ?? "individual";
  const isBox = recordType === "box";
  const origin = existingNewDraft?.origin ?? getInitialOriginForNewEntry();
  const contents = existingNewDraft?.contents ?? [];

  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [duplicateAlreadyInBox, setDuplicateAlreadyInBox] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setDuplicateAlreadyInBox(false);
    const trimmed = description.trim();
    if (!trimmed) {
      setError("Enter a part description to continue.");
      return;
    }
    if (trimmed.length > 160) {
      setError("Part description must be 160 characters or fewer.");
      return;
    }

    if (!isBox) {
      startOrUpdateNewEntryDraft((prev) => ({
        ...prev,
        kind: "new-entry",
        recordType: "individual",
        stage: "picker",
        origin: prev?.origin ?? origin,
        contents: [makeManualContent(trimmed, 1)],
        searchQuery: prev?.searchQuery ?? "",
      }));
      router.push("/add/parts");
      return;
    }

    const exists = contents.some(
      (c) =>
        c.kind === "manual" &&
        c.description.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setDuplicateAlreadyInBox(true);
      return;
    }

    if (contents.length >= 12) {
      setError("Limit of 12 content entries per box reached.");
      return;
    }

    startOrUpdateNewEntryDraft((prev) => ({
      ...prev,
      kind: "new-entry",
      recordType: "box",
      stage: "picker",
      origin: prev?.origin ?? origin,
      contents: [
        ...(prev?.contents ?? []),
        makeManualContent(trimmed, (prev?.contents.length ?? 0) + 1),
      ],
      searchQuery: prev?.searchQuery ?? "",
    }));
    router.push("/add/parts");
  };

  return (
    <AppShell
      title="Manual part description"
      stepIndicator={isBox ? "2 of 4 · Contents" : "2 of 4 · Part"}
      stepProgress={2}
      stepCount={4}
      backHref="/add/parts"
      focusedForm
    >
      <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 flex items-center gap-2 mb-4">
        <Train className="w-4 h-4 text-slate-500 shrink-0" />
        <span className="text-xs sm:text-sm font-bold text-slate-900">
          {formatOriginSummary(origin)}
        </span>
      </div>

      {duplicateAlreadyInBox && (
        <div
          role="alert"
          className="mb-4 rounded-lg bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 flex items-center justify-between gap-2"
        >
          <span className="font-semibold">Already in this box</span>
          <button
            type="button"
            onClick={() => router.push("/add/contents")}
            className="font-bold underline text-amber-900"
          >
            View selected item
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-lg bg-white border border-slate-200 p-4 space-y-4"
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="manual-description-field"
              className="text-xs font-semibold uppercase tracking-wider text-slate-800"
            >
              Part description <span className="text-[#dc2626]">*</span>
            </label>
            <span className="text-xs text-slate-500">
              Used for this record only.
            </span>
          </div>
          <input
            id="manual-description-field"
            type="text"
            maxLength={160}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setError(null);
            }}
            placeholder="Roomette curtain bracket"
            className="w-full h-11 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#dc2626]"
          />
          <div className="flex items-center justify-between mt-1 text-xs text-slate-500">
            <span>
              {error ? (
                <span className="text-red-600 font-semibold">{error}</span>
              ) : (
                "Does not require a CAD part number."
              )}
            </span>
            <span>{description.length}/160</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push("/add/parts")}
            className="flex-1 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold py-2.5 px-4 text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-2.5 px-4 text-sm"
          >
            {isBox ? "Add description" : "Use description"}
          </button>
        </div>
      </form>
    </AppShell>
  );
}
