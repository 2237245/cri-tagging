"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, Check, Train } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { formatOriginSummary } from "@/lib/seeds";
import { suggestedRoute } from "@/lib/workflow";
import { RouteDestination } from "@/lib/types";

const DESTINATION_OPTIONS: Array<{
  value: RouteDestination;
  label: string;
  supportingText: string;
}> = [
  {
    value: "P22",
    label: "P22",
    supportingText: "Internal repair or cleaning",
  },
  {
    value: "P77",
    label: "P77",
    supportingText: "External repair or cleaning",
  },
  {
    value: "Salvage",
    label: "Salvage",
    supportingText: "Salvage route",
  },
  {
    value: "Trash",
    label: "Trash",
    supportingText: "Discard route",
  },
  {
    value: "Storage",
    label: "Storage",
    supportingText: "Choose a storage location",
  },
];

export default function DestinationSelectionPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    getRecordById,
    activeDraft,
    startOrUpdateRoutingDraft,
  } = useDemoStore();

  const record = getRecordById(params.id);
  const routingDraft =
    activeDraft?.kind === "routing" && activeDraft.recordId === params.id
      ? activeDraft
      : null;

  if (!record) {
    return (
      <AppShell title="Where does it go next?" backHref="/records">
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center">
          <p className="text-sm text-slate-600 mb-4">Record not found.</p>
          <Link
            href="/records"
            className="px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
          >
            Back to Records
          </Link>
        </div>
      </AppShell>
    );
  }

  const suggestion = suggestedRoute(routingDraft?.correctedContents ?? record.contents);
  const selectedDestination = routingDraft?.destination;
  const storeFirst = routingDraft?.storeFirst;

  const needsStoreFirstChoice =
    selectedDestination && selectedDestination !== "Storage";

  const canContinue =
    selectedDestination === "Storage" ||
    (Boolean(selectedDestination) && typeof storeFirst === "boolean");

  let continueButtonLabel = "Continue";
  if (selectedDestination === "Storage" || storeFirst === true) {
    continueButtonLabel = "Choose storage";
  } else if (
    (selectedDestination === "P22" || selectedDestination === "P77") &&
    storeFirst === false
  ) {
    continueButtonLabel = "Enter repair details";
  } else if (
    (selectedDestination === "Salvage" || selectedDestination === "Trash") &&
    storeFirst === false
  ) {
    continueButtonLabel = "Review destination";
  }

  const handleSelectDestination = (dest: RouteDestination) => {
    startOrUpdateRoutingDraft(record.id, (prev) => ({
      kind: "routing",
      recordId: record.id,
      ...prev,
      stage: "destination",
      destination: dest,
      storeFirst:
        dest === "Storage"
          ? false
          : typeof prev?.storeFirst === "boolean"
          ? prev.storeFirst
          : undefined,
    }));
  };

  const handleSelectStoreFirst = (val: boolean) => {
    startOrUpdateRoutingDraft(record.id, (prev) => ({
      kind: "routing",
      recordId: record.id,
      ...prev,
      stage: "destination",
      storeFirst: val,
    }));
  };

  const handleContinue = () => {
    if (!selectedDestination || !canContinue) return;
    if (selectedDestination === "Storage" || storeFirst === true) {
      startOrUpdateRoutingDraft(record.id, (prev) => ({
        kind: "routing",
        recordId: record.id,
        ...prev,
        stage: "storage",
      }));
      router.push(`/records/${record.id}/storage`);
      return;
    }

    if (selectedDestination === "P22" || selectedDestination === "P77") {
      startOrUpdateRoutingDraft(record.id, (prev) => ({
        kind: "routing",
        recordId: record.id,
        ...prev,
        stage: "repair",
      }));
      router.push(`/records/${record.id}/repair`);
      return;
    }

    startOrUpdateRoutingDraft(record.id, (prev) => ({
      kind: "routing",
      recordId: record.id,
      ...prev,
      stage: "confirm",
    }));
    router.push(`/records/${record.id}/confirm`);
  };

  const backHref =
    record.status === "Pending"
      ? `/records/${record.id}/check`
      : `/records/${record.id}/update`;

  return (
    <AppShell
      title="Where does it go next?"
      backHref={backHref}
      focusedForm
    >
      {/* Persistent record & origin context */}
      <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 mb-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="font-display font-bold text-sm text-slate-900 tabular-nums">
            {record.code}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-0.5">
            <Train className="w-3.5 h-3.5 text-sky-700 shrink-0" />
            <span>{formatOriginSummary(record.origin)}</span>
          </div>
        </div>
      </div>

      {suggestion && <p className="mb-3 text-sm text-sky-800">Part-number ending suggests <strong>{suggestion}</strong>. Choose the destination that applies.</p>}
      {/* Five destination options */}
      <div className="flex flex-col gap-2.5 mb-4">
        {DESTINATION_OPTIONS.map((opt) => {
          const active = selectedDestination === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => handleSelectDestination(opt.value)}
              className={`w-full text-left rounded-lg bg-white border p-3.5 flex items-center justify-between gap-3 transition ${
                active
                  ? "border-2 border-[#dc2626]"
                  : suggestion === opt.value ? "border-2 border-sky-500 bg-sky-50" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div>
                <div className="font-display font-bold text-base text-slate-900">
                  {opt.label}
                  {suggestion === opt.value && <span className="ml-2 text-xs font-semibold text-sky-700">Suggested</span>}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {opt.supportingText}
                </div>
              </div>
              <span
                className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                  active
                    ? "bg-[#dc2626] border-[#dc2626] text-white"
                    : "border-slate-300 bg-white text-transparent"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Follow-up question for P22, P77, Salvage, Trash */}
      {needsStoreFirstChoice && (
        <section className="rounded-lg bg-white border border-slate-300 p-4 mb-5">
          <h2 className="font-display font-bold text-sm text-slate-900 mb-1">
            Store it before it goes there?
          </h2>
          <p className="text-xs text-slate-600 mb-3">
            {selectedDestination === "P22" ? "Choosing to store first saves P22-Storage and the storage address." : "Choosing to store first saves the record as Stored at a warehouse address."}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSelectStoreFirst(false)}
              className={`rounded border p-3 text-left text-xs font-semibold transition ${
                storeFirst === false
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
              }`}
            >
              No, proceed directly
            </button>
            <button
              type="button"
              onClick={() => handleSelectStoreFirst(true)}
              className={`rounded border p-3 text-left text-xs font-semibold transition ${
                storeFirst === true
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
              }`}
            >
              Yes, store first
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        disabled={!canContinue}
        onClick={handleContinue}
        className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] disabled:bg-slate-300 text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
      >
        <span>{continueButtonLabel}</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </AppShell>
  );
}
