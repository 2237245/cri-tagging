"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PartPicker } from "@/components/PartPicker";
import { useDemoStore } from "@/lib/store";
import { ContentEntry } from "@/lib/types";

export default function AddPartsPage() {
  const router = useRouter();
  const {
    activeDraft,
    getInitialOriginForNewEntry,
    startOrUpdateNewEntryDraft,
    discardActiveDraft,
    role,
  } = useDemoStore();

  const existingNewDraft =
    activeDraft?.kind === "new-entry" ? activeDraft : null;

  useEffect(() => {
    if (!existingNewDraft) {
      const initOrigin = getInitialOriginForNewEntry();
      startOrUpdateNewEntryDraft(() => ({
        kind: "new-entry",
        recordType: "individual",
        stage: "picker",
        origin: initOrigin,
        contents: [],
        searchQuery: "",
      }));
    } else if (existingNewDraft.stage !== "picker") {
      startOrUpdateNewEntryDraft((prev) => ({
        ...(prev ?? {
          kind: "new-entry",
          recordType: "individual",
          origin: getInitialOriginForNewEntry(),
          contents: [],
        }),
        stage: "picker",
      }));
    }
  }, [existingNewDraft, getInitialOriginForNewEntry, startOrUpdateNewEntryDraft]);

  const recordType = existingNewDraft?.recordType ?? "individual";
  const isBox = recordType === "box";
  const origin = existingNewDraft?.origin ?? getInitialOriginForNewEntry();
  const contents = existingNewDraft?.contents ?? [];
  const searchQuery = existingNewDraft?.searchQuery ?? "";

  const handleContentsChange = (nextContents: ContentEntry[]) => {
    startOrUpdateNewEntryDraft((prev) => ({
      ...prev,
      kind: "new-entry",
      recordType: prev?.recordType ?? recordType,
      stage: "picker",
      origin: prev?.origin ?? origin,
      contents: nextContents,
      searchQuery: prev?.searchQuery ?? searchQuery,
    }));
  };

  const handleSearchQueryChange = (q: string) => {
    startOrUpdateNewEntryDraft((prev) => ({
      ...prev,
      kind: "new-entry",
      recordType: prev?.recordType ?? recordType,
      stage: "picker",
      origin: prev?.origin ?? origin,
      contents: prev?.contents ?? contents,
      searchQuery: q,
    }));
  };

  const handleContinue = () => {
    startOrUpdateNewEntryDraft((prev) => ({
      ...prev,
      kind: "new-entry",
      recordType: prev?.recordType ?? recordType,
      stage: "review",
      origin: prev?.origin ?? origin,
      contents: prev?.contents ?? contents,
      searchQuery: prev?.searchQuery ?? searchQuery,
    }));
    router.push("/add/review");
  };

  return (
    <AppShell
      title={isBox ? "Choose box contents" : "Choose a part"}
      stepIndicator={isBox ? "2 of 3 · Contents" : "2 of 3 · Part"}
      stepProgress={2}
      stepCount={3}
      backHref="/add/origin"
      focusedForm
      rightAction={
        <button
          type="button"
          onClick={() => {
            discardActiveDraft();
            router.push("/");
          }}
          className="text-xs font-semibold text-[#dc2626] hover:underline px-1.5 py-1"
        >
          Discard
        </button>
      }
    >
      <PartPicker
        recordType={recordType}
        origin={origin}
        contents={contents}
        searchQuery={searchQuery}
        onSearchQueryChange={handleSearchQueryChange}
        onContentsChange={handleContentsChange}
        onChangeOrigin={() => router.push("/add/origin")}
        onOpenContentsView={() => router.push("/add/contents")}
        onOpenManualView={() => router.push("/add/manual")}
        onContinue={handleContinue}
        continueLabel="Review tag"
        allowNewParts={role !== "Operator"}
      />
    </AppShell>
  );
}
