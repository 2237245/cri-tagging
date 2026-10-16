"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Edit3,
  Train,
} from "lucide-react";
import { AppShell, StatusBadge } from "@/components/AppShell";
import { PartPicker } from "@/components/PartPicker";
import { useDemoStore } from "@/lib/store";
import { formatOriginLocationOnly } from "@/lib/seeds";
import { ContentEntry } from "@/lib/types";

export default function CheckIdentificationPage() {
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

  const [correcting, setCorrecting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (record && !routingDraft) {
      startOrUpdateRoutingDraft(record.id, () => ({
        kind: "routing",
        recordId: record.id,
        stage: "check",
      }));
    }
  }, [record, routingDraft, startOrUpdateRoutingDraft]);

  if (!record) {
    return (
      <AppShell title="Check identification" backHref="/records?queue=pending">
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center">
          <p className="text-sm text-slate-600 mb-4">Record not found.</p>
          <Link
            href="/records?queue=pending"
            className="px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
          >
            Back to Pending validation
          </Link>
        </div>
      </AppShell>
    );
  }

  const isBox = record.type === "box";
  const canCorrectContents = record.status === "Pending";
  const displayedContents: ContentEntry[] =
    routingDraft?.correctedContents ?? record.contents;
  const hasCorrections = Boolean(routingDraft?.correctedContents);

  const handleContentsChange = (nextContents: ContentEntry[]) => {
    startOrUpdateRoutingDraft(record.id, (prev) => ({
      kind: "routing",
      recordId: record.id,
      stage: "check",
      ...prev,
      correctedContents: nextContents,
    }));
  };

  const handleDetailsAreCorrect = () => {
    startOrUpdateRoutingDraft(record.id, (prev) => ({
      kind: "routing",
      recordId: record.id,
      ...prev,
      stage: "destination",
    }));
    router.push(`/records/${record.id}/destination`);
  };

  if (correcting && canCorrectContents) {
    return (
      <AppShell
        title={isBox ? "Correct box contents" : "Correct selected part"}
        subtitle={`Record ${record.code} · Car and origin are read-only`}
        backHref={`/records/${record.id}/check`}
        onBack={() => setCorrecting(false)}
        backLabel="Back to identification check"
        focusedForm
      >
        <PartPicker
          recordType={record.type}
          origin={record.origin}
          contents={displayedContents}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onContentsChange={handleContentsChange}
          onContinue={() => setCorrecting(false)}
          continueLabel="Return to identification check"
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Check identification"
      subtitle="Verify the recorded details before choosing a destination."
      backHref="/records?queue=pending"
      backLabel="Pending validation"
      focusedForm
    >
      {/* Code & status */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {isBox ? "Box code" : "Tracking code"} (read-only)
            </div>
            <div className="font-display font-bold text-xl text-slate-900 tabular-nums mt-0.5">
              {record.code}
            </div>
          </div>
          <StatusBadge status={record.status} />
        </div>
      </section>

      {/* Read-only Car and Origin */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Train className="w-3.5 h-3.5 text-sky-700" />
            <span>Origin in car (read-only)</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-slate-500">Car</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {record.origin.carName} {record.origin.carNumber}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Location in car</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {formatOriginLocationOnly(record.origin)}
            </div>
          </div>
        </div>
      </section>

      {/* Part or Box contents */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {isBox
                ? `Contents (${displayedContents.length})`
                : "Identified part"}
            </span>
            {hasCorrections && (
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[11px] font-semibold">
                Corrected in draft
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {displayedContents.map((item) => {
            const hasExtra =
              Boolean(item.fullDescription) &&
              item.fullDescription !== item.description;
            const isExpanded = Boolean(expanded[item.id]);

            return (
              <div
                key={item.id}
                className="rounded border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-sky-800 tabular-nums">
                      {item.partNumber || "Manual entry"}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 mt-0.5">
                      {isExpanded && item.fullDescription
                        ? item.fullDescription
                        : item.description}
                    </div>
                  </div>
                  {hasExtra && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline shrink-0"
                    >
                      <span>{isExpanded ? "Compact" : "Full details"}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleDetailsAreCorrect}
          className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
        >
          <span>Details are correct</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        {canCorrectContents && (
          <button
            type="button"
            onClick={() => setCorrecting(true)}
            className="w-full rounded bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Edit3 className="w-4 h-4" />
            <span>Correct part / contents</span>
          </button>
        )}
      </div>
    </AppShell>
  );
}
