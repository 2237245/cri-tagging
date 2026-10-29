"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Edit3,
  Plus,
  QrCode,
  Train,
  Warehouse,
  Wrench,
} from "lucide-react";
import {
  AppShell,
  DraftConflictModal,
  getDraftSummaryText,
  StatusBadge,
} from "@/components/AppShell";
import { isStored } from "@/lib/workflow";
import { useDemoStore } from "@/lib/store";
import {
  formatDisplayDate,
  formatOriginLocationOnly,
  formatStorageAddress,
  getDaysLate,
  isRepairStatus,
} from "@/lib/seeds";

function RecordDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    records,
    canReview,
    getRecordById,
    activeDraft,
    discardActiveDraft,
  } = useDemoStore();

  const [moreDetailsOpen, setMoreDetailsOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
    {}
  );
  const [conflictAction, setConflictAction] = useState<
    "check" | "add-another" | "complete-repair" | null
  >(null);

  const record = getRecordById(params.id);

  if (!record) {
    return (
      <AppShell title="Record not found" backHref="/records">
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center">
          <p className="text-sm text-slate-600 mb-4">
            This tracking record was not found on this device.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Link
              href="/records"
              className="px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
            >
              Records
            </Link>
            <Link
              href="/"
              className="px-4 py-2 rounded border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
            >
              Home
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const isBox = record.type === "box";
  const daysLate = getDaysLate(record);
  const fromPending = searchParams.get("from") === "pending";
  const justCreated = searchParams.get("created") === "1";
  const justRouted = searchParams.get("routed") === "1";

  const remainingPendingCount = records.filter(
    (r) => r.status === "Pending"
  ).length;

  const draftSummary = activeDraft
    ? getDraftSummaryText(activeDraft, (id) => getRecordById(id)?.code)
    : null;

  const toggleExpandItem = (id: string) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleStartCheck = () => {
    if (
      activeDraft &&
      !(activeDraft.kind === "routing" && activeDraft.recordId === record.id)
    ) {
      setConflictAction("check");
      return;
    }
    router.push(`/records/${record.id}/check`);
  };

  const handleStartCompleteRepair = () => {
    if (
      activeDraft &&
      !(activeDraft.kind === "routing" && activeDraft.recordId === record.id)
    ) {
      setConflictAction("complete-repair");
      return;
    }
    router.push(`/records/${record.id}/repair?mode=complete`);
  };

  const handleAddAnother = () => {
    if (activeDraft) {
      setConflictAction("add-another");
      return;
    }
    router.push("/add");
  };

  return (
    <AppShell
      title={isBox ? "Box details" : "Part details"}
      backHref={fromPending && canReview ? "/records?queue=pending" : "/records"}
      backLabel={fromPending && canReview ? "Pending validation" : "Records"}
    >
      {/* 1. Which box / part? Tracking code and current status */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {isBox ? "Box code" : "Tracking code"}
            </div>
            <div className="font-display font-bold text-xl sm:text-2xl text-slate-900 tabular-nums mt-0.5">
              {record.code}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <StatusBadge status={record.status} daysLate={daysLate} />
            <span className="text-xs font-medium text-slate-500">
              {isBox ? "Box record" : "Individual part"}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Where did it come from? Car model, number and full recorded origin */}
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

      {/* 3. Current whereabouts: Storage location, Repair summary, or Reinstalled */}
      {isStored(record.status) && record.storage && (
        <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            <Warehouse className="w-3.5 h-3.5 text-sky-700" />
            <span>Storage location</span>
          </div>
          <div className="text-sm font-bold text-slate-900">
            {formatStorageAddress(record.storage)}
          </div>
        </section>
      )}

      {isRepairStatus(record.status) && (
        <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Wrench className="w-3.5 h-3.5 text-amber-700" />
              <span>Repair details</span>
            </div>
            {daysLate > 0 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-red-100 text-red-800 text-xs font-bold">
                {daysLate} {daysLate === 1 ? "day late" : "days late"}
              </span>
            )}
          </div>

          {record.repair ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-slate-500">
                  {record.repair.environment === "internal"
                    ? "CAD workshop"
                    : "Supplier"}
                </div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {record.repair.facilityName || "Not specified"}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Responsible person</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {record.repair.responsiblePerson}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Sent date</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {formatDisplayDate(record.repair.sentDate)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">
                  Expected return date
                </div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {record.repair.expectedReturnDate
                    ? formatDisplayDate(record.repair.expectedReturnDate)
                    : "Return date not recorded"}
                </div>
              </div>
              {record.repair.description && (
                <div className="sm:col-span-2">
                  <div className="text-xs text-slate-500">
                    Repair description
                  </div>
                  <div className="text-slate-800 mt-0.5">
                    {record.repair.description}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-sm text-slate-700">
              Routed to <span className="font-bold">{record.status}</span>.
              Repair details have not been entered yet.
            </div>
          )}
        </section>
      )}

      {record.status === "Reinstalled" && record.reinstallation && (
        <section className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-4 mb-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 mb-1">
            Reinstallation complete
          </div>
          <div className="text-sm font-bold text-emerald-950">
            Reinstalled on {formatDisplayDate(record.reinstallation.date)}
          </div>
          <div className="text-xs text-emerald-800 mt-0.5">
            Recorded by {record.reinstallation.operator}
          </div>
        </section>
      )}

      {/* 4. What is inside? / Part identity */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {isBox ? "Contents" : "Part identity"}
          </span>
          {isBox && (
            <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-semibold">
              {record.contents.length}{" "}
              {record.contents.length === 1 ? "content" : "contents"}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          {record.contents.map((item) => {
            const hasExtraDetail =
              Boolean(item.fullDescription) &&
              item.fullDescription !== item.description;
            const isExpanded = Boolean(expandedItems[item.id]);

            return (
              <div
                key={item.id}
                className="rounded border border-slate-200 bg-slate-50/70 p-3"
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
                  {hasExtraDetail && (
                    <button
                      type="button"
                      onClick={() => toggleExpandItem(item.id)}
                      className="text-xs font-semibold text-sky-700 hover:underline shrink-0"
                    >
                      {isExpanded ? "Compact" : "Full details"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Collapsible More details section */}
      <section className="rounded-lg bg-white border border-slate-200 mb-5">
        <button
          type="button"
          onClick={() => setMoreDetailsOpen((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-600 hover:bg-slate-50 transition"
        >
          <span>More details</span>
          {moreDetailsOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {moreDetailsOpen && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-100 text-xs text-slate-700 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="text-slate-500">Created</div>
                <div className="font-medium text-slate-900">
                  {formatDisplayDate(record.createdAt)} · {record.createdBy}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Last updated</div>
                <div className="font-medium text-slate-900">
                  {formatDisplayDate(record.updatedAt)} · {record.updatedBy}
                </div>
              </div>
            </div>

            {!isStored(record.status) && (
              <div>
                <div className="text-slate-500">Last recorded storage</div>
                <div className="font-medium text-slate-900">
                  {record.storage
                    ? formatStorageAddress(record.storage)
                    : "No storage location recorded"}
                </div>
              </div>
            )}

            {!isRepairStatus(record.status) && (
              <div>
                <div className="text-slate-500">Last recorded repair</div>
                <div className="font-medium text-slate-900">
                  {record.repair
                    ? `${
                        record.repair.facilityName ||
                        (record.repair.environment === "internal"
                          ? "P22"
                          : "External supplier")
                      } · Responsible: ${record.repair.responsiblePerson} (${
                        record.repair.description || "No description"
                      })`
                    : "No repair details recorded"}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {record.identificationPhoto && <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <h2 className="text-sm font-bold mb-2">Part photo</h2>
        <img src={record.identificationPhoto} alt="Part identification" className="rounded border border-slate-200 max-h-96" />
      </section>}

      {(record.qaReportName || record.validationNote || record.validationPhoto) && <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4 space-y-4">
        {record.qaReportName && <div><h2 className="text-sm font-bold">QA report <span className="text-xs font-normal text-slate-500">· Sample data</span></h2><p className="text-sm text-slate-700 mt-1">{record.qaReportName}</p></div>}
        {record.validationNote && <div><h2 className="text-sm font-bold">Validation notes</h2><p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap break-words">{record.validationNote}</p></div>}
        {record.validationPhoto && <div><h2 className="text-sm font-bold mb-2">Validation photo</h2><img src={record.validationPhoto} alt="Photo recorded during identification check" className="rounded border border-slate-200 max-h-96" /></div>}
      </section>}

      {/* Primary and secondary actions */}
      <div className="flex flex-col gap-2.5">
        {record.status === "Pending" ? (
          canReview ? <button
            type="button"
            onClick={handleStartCheck}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <span>Review &amp; route</span>
            <ArrowRight className="w-4 h-4" />
          </button> : <p className="text-sm text-slate-600 rounded border border-slate-200 bg-white p-3">Awaiting identification check by a Reviewer.</p>
        ) : (record.status === "P22" || record.status === "P77") &&
          !record.repair ? (
          <>
            <button
              type="button"
              onClick={handleStartCompleteRepair}
              className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <Wrench className="w-4 h-4" />
              <span>Complete repair details</span>
            </button>
            <Link
              href={`/records/${record.id}/update`}
              className="w-full rounded bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <Edit3 className="w-4 h-4" />
              <span>Update</span>
            </Link>
          </>
        ) : (
          <Link
            href={`/records/${record.id}/update`}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Edit3 className="w-4 h-4" />
            <span>Update</span>
          </Link>
        )}

        <Link
          href={`/records/${record.id}/label`}
          className="w-full rounded bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
        >
          <QrCode className="w-4 h-4 text-sky-700" />
          <span>View label</span>
        </Link>

        {justCreated && (
          <button
            type="button"
            onClick={handleAddAnother}
            className="w-full rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add another</span>
          </button>
        )}

        {justRouted && canReview && (
          <Link
            href="/records?queue=pending"
            className="w-full rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <span>
              Review next pending ({remainingPendingCount} remaining)
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <DraftConflictModal
        open={Boolean(conflictAction)}
        onClose={() => setConflictAction(null)}
        onResume={() => {
          setConflictAction(null);
          if (draftSummary) {
            router.push(draftSummary.resumeHref);
          }
        }}
        onDiscardAndProceed={() => {
          const action = conflictAction;
          setConflictAction(null);
          discardActiveDraft();
          if (action === "check") {
            router.push(`/records/${record.id}/check`);
          } else if (action === "complete-repair") {
            router.push(`/records/${record.id}/repair?mode=complete`);
          } else if (action === "add-another") {
            router.push("/add");
          }
        }}
      />
    </AppShell>
  );
}

export default function RecordDetailPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Record details" backHref="/records">
          <div className="text-sm text-slate-500 py-8 text-center">
            Loading record...
          </div>
        </AppShell>
      }
    >
      <RecordDetailContent />
    </Suspense>
  );
}
