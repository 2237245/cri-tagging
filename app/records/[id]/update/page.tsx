"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronRight,
  Compass,
  Train,
  Warehouse,
  Wrench,
} from "lucide-react";
import { AppShell, StatusBadge } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { formatOriginSummary } from "@/lib/seeds";

export default function UpdateActionsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { getRecordById, startOrUpdateRoutingDraft } = useDemoStore();

  const record = getRecordById(params.id);

  if (!record) {
    return (
      <AppShell title="Update record" backHref="/records">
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

  // Pending records use Review & route instead of the update menu (Spec E1)
  if (record.status === "Pending") {
    return (
      <AppShell
        title="Review required first"
        backHref={`/records/${record.id}`}
        focusedForm
      >
        <div className="rounded-lg bg-white border border-slate-200 p-5 text-center">
          <p className="text-sm text-slate-700 mb-4">
            Pending records must complete the identification review before
            routing.
          </p>
          <Link
            href={`/records/${record.id}/check`}
            className="inline-flex px-4 py-2.5 rounded bg-[#dc2626] text-white text-xs font-semibold"
          >
            Review &amp; route
          </Link>
        </div>
      </AppShell>
    );
  }

  const handleChangeDestination = () => {
    startOrUpdateRoutingDraft(record.id, () => ({
      kind: "routing",
      recordId: record.id,
      stage: "destination",
      fromUpdateChangeDestination: true,
    }));
    router.push(`/records/${record.id}/destination`);
  };

  return (
    <AppShell
      title="Update record"
      subtitle="Choose the change you want to make."
      backHref={`/records/${record.id}`}
      focusedForm
    >
      {/* Read-only record identity & origin header */}
      <div className="rounded-lg bg-white border border-slate-200 p-4 mb-4 flex items-start justify-between gap-2">
        <div>
          <div className="font-display font-bold text-base text-slate-900 tabular-nums">
            {record.code}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-0.5">
            <Train className="w-3.5 h-3.5 text-sky-700 shrink-0" />
            <span>{formatOriginSummary(record.origin)}</span>
          </div>
        </div>
        <StatusBadge status={record.status} />
      </div>

      {/* Action menu (S15) */}
      <div className="flex flex-col gap-2.5">
        <Link
          href={`/records/${record.id}/storage?mode=edit`}
          className="w-full rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
              <Warehouse className="w-5 h-5 text-sky-700" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                Edit storage location
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Update the warehouse shelf or position
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </Link>

        {record.repair && (
          <Link
            href={`/records/${record.id}/repair?mode=edit`}
            className="w-full rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-slate-900">
                  Edit repair details
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Update supplier/workshop, description, responsible person or
                  dates
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </Link>
        )}

        {(record.status === "P22" || record.status === "P77") &&
          !record.repair && (
            <Link
              href={`/records/${record.id}/repair?mode=complete`}
              className="w-full rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                  <Wrench className="w-5 h-5 text-amber-700" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-slate-900">
                    Complete repair details
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">
                    Enter work details and dates for the recorded {record.status}{" "}
                    route
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
            </Link>
          )}

        <button
          type="button"
          onClick={handleChangeDestination}
          className="w-full text-left rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                Change destination
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Route to storage, repair, salvage or trash
              </div>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>

        {record.status !== "Reinstalled" && (
          <Link
            href={`/records/${record.id}/reinstall`}
            className="w-full rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-slate-900">
                  Mark reinstalled
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Record that this {record.type === "box" ? "entire box" : "part"}{" "}
                  has been reinstalled
                </div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </Link>
        )}
      </div>
    </AppShell>
  );
}
