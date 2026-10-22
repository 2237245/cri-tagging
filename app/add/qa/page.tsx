"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { SAMPLE_QA_REPORTS } from "@/lib/workflow";
import { useDemoStore } from "@/lib/store";

export default function QAReportPage() {
  const router = useRouter();
  const { activeDraft, startOrUpdateNewEntryDraft } = useDemoStore();
  const draft = activeDraft?.kind === "new-entry" ? activeDraft : null;
  const continueToReview = (skip = false) => {
    if (!draft) return;
    startOrUpdateNewEntryDraft(() => ({ ...draft, stage: "review", qaReportName: skip ? undefined : draft.qaReportName }));
    router.push("/add/review");
  };
  return <AppShell title="Attach a QA report" subtitle="Optional · Choose an available report for this tag." backHref={draft?.isList ? "/add/origin" : "/add/parts"} focusedForm stepIndicator="3 of 4 · QA report" stepProgress={3} stepCount={4}>
    {!draft?.contents.length ? <Link href="/add">Choose parts first</Link> : <>
      <section className="bg-white border border-slate-200 rounded-lg p-4 mb-4">
        <div className="flex justify-between gap-2 mb-2"><h2 className="font-bold">Available QA reports</h2><span className="text-xs text-sky-800 bg-sky-50 rounded px-2 py-1">Sample data</span></div>
        <p className="text-sm text-slate-600 mb-4">Sample document-library results. Select a report name to attach to {draft.isList && draft.recordType === "individual" ? "every new tag" : "this tag"}.</p>
        <div className="space-y-2">
          {SAMPLE_QA_REPORTS.map((name) => <label key={name} className={`flex items-start gap-3 p-3 rounded border cursor-pointer ${draft.qaReportName === name ? "bg-red-50 border-red-500" : "border-slate-200"}`}>
            <input type="radio" name="qa-report" checked={draft.qaReportName === name} onChange={() => startOrUpdateNewEntryDraft(() => ({ ...draft, stage: "qa", qaReportName: name }))} className="mt-1 accent-red-600" />
            <span className="text-sm font-medium">{name}</span>
          </label>)}
        </div>
      </section>
      <button onClick={() => continueToReview()} className="w-full bg-red-600 hover:bg-red-700 text-white rounded p-3 font-semibold text-sm mb-2">Continue to review</button>
      <button onClick={() => continueToReview(true)} className="w-full bg-white border border-slate-300 rounded p-3 font-semibold text-sm">Skip QA report</button>
    </>}
  </AppShell>;
}
