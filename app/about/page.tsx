"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";

export default function AboutDemoPage() {
  const router = useRouter();
  const { resetDemoData } = useDemoStore();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmReset = () => {
    resetDemoData();
    setConfirmOpen(false);
    router.push("/");
  };

  return (
    <AppShell
      title="About this demo"
      subtitle="Project Sleeper component tagging demonstration"
      backHref="/"
    >
      {/* Core concise statement required by Section 1 */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
            <Info className="w-5 h-5 text-sky-700" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">
              Sample data. Changes stay in this browser. Shared links open a
              copy.
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              This web application demonstrates the Sleeper component and box
              tagging workflow on a phone or desktop browser without requiring a
              password or shared database. Choose a sample Operator or Reviewer role to enter.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4 space-y-2.5 text-xs sm:text-sm text-slate-700">
        <h3 className="font-display font-bold text-sm text-slate-900">
          How demo persistence and QR links work
        </h3>
        <p>
          On first visit, the browser loads 13 seeded tracking records alongside
          the Sleeper cars, origins, parts catalogue and warehouse storage
          locations. Edits and newly created tags persist in this browser until
          you reset the demo.
        </p>
        <p>
          Identification labels normally encode a portable snapshot in the QR link.
          Scanning that QR on a second phone opens a local copy of the record
          with its full box contents or part details. Generating a fresh label
          captures the latest local values; an older printed QR opens the
          snapshot captured when it was generated. Large boxes use a QR that opens
          the record on this device. Validation photos stay on the device and are
          not included in shared links. QA reports and rack limits are sample data.
        </p>
      </section>

      {/* Reset demo data */}
      <section className="rounded-lg bg-white border border-slate-200 p-4">
        <h3 className="font-display font-bold text-sm text-slate-900 mb-1">
          Restart the demonstration
        </h3>
        <p className="text-xs text-slate-600 mb-3.5">
          Restore the original 13 seeded records, clear any unsaved draft or
          remembered origin, and reset relative dates on this device.
        </p>

        {!confirmOpen ? (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-red-300 bg-white hover:bg-red-50 text-xs font-bold uppercase tracking-wider text-red-700 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset demo data</span>
          </button>
        ) : (
          <div
            role="alertdialog"
            aria-labelledby="reset-confirm-heading"
            className="rounded-lg bg-red-50 border border-red-200 p-4 space-y-3"
          >
            <div
              id="reset-confirm-heading"
              className="font-display font-bold text-sm text-red-950"
            >
              Reset the demo on this device? This removes your demo entries and
              restores the sample records.
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold"
              >
                Reset demo data
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
}
