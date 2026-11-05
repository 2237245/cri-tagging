"use client";

import type { SharedAllowance } from "@/lib/feedback-intake";

export function FeedbackAllowance({ allowance, error, refresh }: { allowance: SharedAllowance | null; error: string; refresh: () => void }) {
  const reset = allowance ? new Intl.DateTimeFormat("en-CA", {
    timeZone: allowance.timezone, weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short",
  }).format(new Date(allowance.resetsAt)) : "";
  return (
    <section aria-label="Shared feedback allowance" className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
      <div className="flex items-center justify-between gap-3"><h3 className="font-semibold text-slate-900">CAD feedback allowance</h3>
        <button type="button" onClick={refresh} className="rounded px-2 py-1 font-semibold hover:bg-slate-200">Refresh</button></div>
      {allowance ? <>
        <p className="mt-1"><strong>{allowance.weeklyRemaining} of {allowance.weeklyLimit} requests left this week</strong></p>
        <p className="mt-1 text-xs">{allowance.weeklyUsed} sent or uploading this week · {allowance.monthlyRemaining} of {allowance.monthlyLimit} left this month.</p>
        <p className="mt-1 text-xs">Weekly reset: {reset} (Toronto time).</p>
        {(allowance.weeklyRemaining === 0 || allowance.monthlyRemaining === 0) && <p role="status" className="mt-2 text-amber-900">The shared allowance is used up. You can still record and download a preview.</p>}
        {allowance.storageRemainingBytes === 0 && <p role="status" className="mt-2 text-amber-900">Recording storage is full. Contact the Consultant; existing recordings are safe.</p>}
      </> : <p className="mt-1">{error || "Checking the shared allowance…"}</p>}
      {allowance && error && <p role="status" className="mt-2 text-amber-900">{error}</p>}
      <p className="mt-2 text-xs text-slate-500">Shared by everyone using Tagging. No feedback sign-in is needed. Previews and discarded takes use no requests.</p>
    </section>
  );
}
