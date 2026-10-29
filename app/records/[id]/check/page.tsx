"use client";

import React, { useEffect, useRef, useState } from "react";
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
import { prepareValidationPhoto } from "@/lib/photo";
import { SAMPLE_QA_REPORTS } from "@/lib/workflow";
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

  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const photoRequest = useRef(0);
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

      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <label htmlFor="validation-qa-report" className="text-sm font-bold">QA report <span className="font-normal text-slate-500">(optional)</span></label>
          <span className="rounded bg-sky-50 px-2 py-1 text-xs text-sky-800">Sample data</span>
        </div>
        <select id="validation-qa-report" value={routingDraft?.qaReportName ?? record.qaReportName ?? ""}
          onChange={(e) => startOrUpdateRoutingDraft(record.id, (prev) => ({ kind: "routing", recordId: record.id, stage: "check", ...prev, qaReportName: e.target.value }))}
          className="w-full rounded border border-slate-300 bg-white p-3 text-sm">
          <option value="">No report attached</option>
          {SAMPLE_QA_REPORTS.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
        <p className="text-xs text-slate-500 mt-2">Choose an example report to link during validation.</p>
      </section>

      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4 space-y-4">
        <div>
          <label htmlFor="validation-note" className="block text-sm font-bold mb-2">Notes <span className="font-normal text-slate-500">(optional)</span></label>
          <textarea id="validation-note" rows={3} placeholder="Missing items, damage, or anything to flag…"
            value={routingDraft?.validationNote ?? record.validationNote ?? ""}
            onChange={(e) => startOrUpdateRoutingDraft(record.id, (prev) => ({ kind: "routing", recordId: record.id, stage: "check", ...prev, validationNote: e.target.value }))}
            className="w-full rounded border border-slate-300 p-3 text-sm" />
        </div>
        <div>
          <label htmlFor="validation-photo" className="block text-sm font-bold mb-2">Photo <span className="font-normal text-slate-500">(optional)</span></label>
          <input id="validation-photo" type="file" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded file:border file:border-slate-300 file:bg-slate-50 file:px-3 file:py-2"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const request = ++photoRequest.current;
              setPhotoBusy(true); setPhotoError("");
              try {
                const photo = await prepareValidationPhoto(file);
                if (request === photoRequest.current) startOrUpdateRoutingDraft(record.id, (prev) => ({ kind: "routing", recordId: record.id, stage: "check", ...prev, validationPhoto: photo }));
              } catch (error) { if (request === photoRequest.current) setPhotoError(error instanceof Error ? error.message : "Could not load photo."); }
              finally { if (request === photoRequest.current) setPhotoBusy(false); }
            }} />
          <p className="text-xs text-slate-500 mt-2">Take a photo or choose one from your library. Kept on this device.</p>
          {photoBusy && <p role="status" className="text-xs mt-2">Preparing photo…</p>}
          {photoError && <p role="alert" className="text-sm text-red-600 mt-2">{photoError}</p>}
          {(routingDraft?.validationPhoto ?? record.validationPhoto) && <div className="mt-3">
            <img src={routingDraft?.validationPhoto ?? record.validationPhoto} alt="Validation evidence preview" className="max-h-64 rounded border border-slate-200" />
            <button type="button" onClick={() => {
              ++photoRequest.current; setPhotoBusy(false);
              startOrUpdateRoutingDraft(record.id, (prev) => ({ kind: "routing", recordId: record.id, stage: "check", ...prev, validationPhoto: "" }));
            }} className="text-xs font-semibold text-red-600 mt-2">Remove photo</button>
          </div>}
        </div>
      </section>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          disabled={photoBusy}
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
