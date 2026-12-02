"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  ClipboardCheck,
  FilePlus2,
  FileText,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  AppShell,
  DraftConflictModal,
  getDraftSummaryText,
} from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";

export default function HomePage() {
  const router = useRouter();
  const {
    records,
    customParts,
    role, canReview,
    activeDraft,
    discardActiveDraft,
    getRecordById,
  } = useDemoStore();
  const [conflictOpen, setConflictOpen] = useState(false);

  const pendingCount = records.filter((r) => r.status === "Pending").length;

  const draftSummary = activeDraft && (activeDraft.kind !== "routing" || canReview)
    ? getDraftSummaryText(activeDraft, (id) => getRecordById(id)?.code)
    : null;

  const handleAddPartsClick = () => {
    if (activeDraft && activeDraft.kind === "routing") {
      setConflictOpen(true);
      return;
    }
    if (activeDraft && activeDraft.kind === "new-entry") {
      setConflictOpen(true);
      return;
    }
    router.push("/add");
  };

  return (
    <AppShell>
      {/* Project context bar */}
      <div className="mb-4 flex items-center justify-between rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-xs text-slate-600">
        <div className="flex items-center gap-2 font-medium text-slate-800">
          <span className="w-2 h-2 rounded-full bg-[#dc2626]" />
          <span>Project Sleeper · Demo</span>
        </div>
        <span className="text-slate-500">Role: {role}</span>
      </div>

      {/* Continue draft card (only shown when a draft exists) */}
      {activeDraft && draftSummary && (
        <section
          aria-label="Continue draft"
          className="mb-5 rounded-lg bg-white border border-slate-200 border-l-4 border-l-amber-500 p-4 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
              <FileText className="w-3.5 h-3.5" />
              <span>Continue draft</span>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              {draftSummary.stageLabel}
            </span>
          </div>

          <div className="font-display font-bold text-base text-slate-900">
            {draftSummary.title}
          </div>
          <div className="text-sm text-slate-600 mt-0.5 mb-3.5">
            {draftSummary.subtitle}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={draftSummary.resumeHref}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded bg-[#0f172a] hover:bg-slate-800 text-white font-semibold py-2.5 px-4 text-sm transition"
            >
              <span>Resume draft</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={discardActiveDraft}
              className="inline-flex items-center justify-center gap-1.5 rounded bg-white hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-300 py-2.5 px-3 text-sm font-medium transition"
              aria-label="Discard draft"
              title="Discard draft"
            >
              <Trash2 className="w-4 h-4" />
              <span>Discard</span>
            </button>
          </div>
        </section>
      )}

      {/* Three main task actions */}
      <section aria-label="Primary tasks" className="flex flex-col gap-3">
        <button
          type="button"
          onClick={handleAddPartsClick}
          className="w-full text-left rounded-lg bg-[#dc2626] hover:bg-[#b91c1c] active:bg-[#991b1b] text-white p-4 flex items-center justify-between gap-3 transition shadow-xs"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base sm:text-lg leading-tight">
                Stripping-P1
              </div>
              <div className="text-xs sm:text-sm text-red-50 mt-0.5">
                Mother / Child ID BOM, box, or individual part
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-white shrink-0" />
        </button>

        {canReview ? (
        <Link
          href="/records?queue=pending"
          className="w-full text-left rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5 text-amber-700" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-base sm:text-lg text-slate-900 leading-tight">
                  Pending validation · {pendingCount}
                </span>
                <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                  {pendingCount}
                </span>
              </div>
              <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {pendingCount}{" "}
                {pendingCount === 1
                  ? "item awaiting review"
                  : "items awaiting review"}
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </Link>

        ) : <div className="rounded-lg border border-slate-200 bg-slate-100 p-4 text-sm text-slate-600"><strong>Pending validation</strong><p className="mt-1">Reviewer access required to check and route records.</p></div>}

        <Link
          href="/records?focusSearch=1"
          className="w-full text-left rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
              <Search className="w-5 h-5 text-sky-700" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-base sm:text-lg text-slate-900 leading-tight">
                Find a part or box
              </div>
              <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Search tracking code, part or car
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </Link>

        {canReview && <Link
          href="/parts/new"
          className="w-full text-left rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <FilePlus2 className="w-5 h-5 text-emerald-700" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-base sm:text-lg text-slate-900 leading-tight">
                  Create part number
                </span>
                {customParts.length > 0 && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900">
                    {customParts.length} created
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Magic Search, auto-sequence M-XXX-XXXX &amp; suffix
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </Link>}
      </section>

      <DraftConflictModal
        open={conflictOpen}
        onClose={() => setConflictOpen(false)}
        onResume={() => {
          setConflictOpen(false);
          if (draftSummary) {
            router.push(draftSummary.resumeHref);
          }
        }}
        onDiscardAndProceed={() => {
          setConflictOpen(false);
          discardActiveDraft();
          router.push("/add");
        }}
      />
    </AppShell>
  );
}
