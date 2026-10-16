"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Train } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { formatOriginLocationOnly } from "@/lib/seeds";

export default function ReinstallConfirmationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { getRecordById, commitMarkReinstalled, setFlashMessage } =
    useDemoStore();

  const record = getRecordById(params.id);

  if (!record) {
    return (
      <AppShell title="Mark reinstalled" backHref="/records">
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

  const isBox = record.type === "box";

  const handleConfirm = () => {
    const updated = commitMarkReinstalled(record.id);
    if (updated) {
      setFlashMessage("Record marked as Reinstalled", "success");
      router.push(`/records/${record.id}`);
    }
  };

  return (
    <AppShell
      title={
        isBox
          ? "Mark this entire box record as reinstalled?"
          : "Mark this part as reinstalled?"
      }
      subtitle="This updates the record status to Reinstalled and retains prior storage and repair details as last-recorded information."
      backHref={`/records/${record.id}/update`}
      focusedForm
    >
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {isBox ? "Box code" : "Tracking code"}
        </div>
        <div className="font-display font-bold text-xl text-slate-900 tabular-nums mt-0.5">
          {record.code}
        </div>
      </section>

      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
          <Train className="w-3.5 h-3.5 text-sky-700" />
          <span>Origin in car</span>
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

      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
          {isBox
            ? `Box contents (${record.contents.length})`
            : "Part identity"}
        </div>
        <div className="space-y-1.5">
          {record.contents.map((item) => (
            <div key={item.id} className="text-xs text-slate-800">
              <span className="font-bold text-slate-900 tabular-nums">
                {item.partNumber || "Manual entry"}
              </span>{" "}
              — {item.description}
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Mark reinstalled</span>
        </button>

        <Link
          href={`/records/${record.id}`}
          className="w-full rounded bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm text-center transition"
        >
          Cancel
        </Link>
      </div>
    </AppShell>
  );
}
