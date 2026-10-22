"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Clock,
  Search,
  SlidersHorizontal,
  Train,
  X,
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
  ALL_STATUSES,
  CARS_BY_MODEL,
  formatDisplayDate,
  formatOriginSummary,
  formatShortDate,
  formatStorageAddress,
  getDaysLate,
  isRepairStatus,
  searchAndFilterRecords,
  statusDisplayLabel,
} from "@/lib/seeds";
import { CarName, RecordStatus, TrackingRecord } from "@/lib/types";

function RecordsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    records,
    canReview,
    activeDraft,
    discardActiveDraft,
    getRecordById,
  } = useDemoStore();

  const isPendingQueue = searchParams.get("queue") === "pending";
  const initialQuery = searchParams.get("q") ?? "";
  const initialCarName = searchParams.get("carName") ?? "all";
  const initialCarNumber = searchParams.get("carNumber") ?? "all";
  const initialType = (searchParams.get("type") ?? "all") as
    | "all"
    | "individual"
    | "box";
  const initialStatus = isPendingQueue
    ? "Pending"
    : searchParams.get("status") ?? "all";
  const focusSearch = searchParams.get("focusSearch") === "1";

  const [query, setQuery] = useState(initialQuery);
  const [appliedCarName, setAppliedCarName] = useState(initialCarName);
  const [appliedCarNumber, setAppliedCarNumber] = useState(initialCarNumber);
  const [appliedType, setAppliedType] = useState<
    "all" | "individual" | "box"
  >(initialType);
  const [appliedStatus, setAppliedStatus] = useState(initialStatus);

  // Filter panel draft state
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [draftCarName, setDraftCarName] = useState(initialCarName);
  const [draftCarNumber, setDraftCarNumber] = useState(initialCarNumber);
  const [draftType, setDraftType] = useState<"all" | "individual" | "box">(
    initialType
  );
  const [draftStatus, setDraftStatus] = useState(initialStatus);

  // Conflict modal when starting Review & route while another draft exists
  const [conflictTargetId, setConflictTargetId] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    const cName = searchParams.get("carName") ?? "all";
    const cNum = searchParams.get("carNumber") ?? "all";
    const t = (searchParams.get("type") ?? "all") as
      | "all"
      | "individual"
      | "box";
    const s =
      searchParams.get("queue") === "pending"
        ? "Pending"
        : searchParams.get("status") ?? "all";
    setAppliedCarName(cName);
    setAppliedCarNumber(cNum);
    setAppliedType(t);
    setAppliedStatus(s);
  }, [searchParams]);

  useEffect(() => {
    if (focusSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [focusSearch]);

  const syncUrlParams = (next: {
    q?: string;
    carName?: string;
    carNumber?: string;
    type?: string;
    status?: string;
  }) => {
    const params = new URLSearchParams();
    if (isPendingQueue) {
      params.set("queue", "pending");
    }
    const qVal = next.q !== undefined ? next.q : query;
    const cName = next.carName !== undefined ? next.carName : appliedCarName;
    const cNum =
      next.carNumber !== undefined ? next.carNumber : appliedCarNumber;
    const tVal = next.type !== undefined ? next.type : appliedType;
    const sVal = isPendingQueue
      ? "Pending"
      : next.status !== undefined
      ? next.status
      : appliedStatus;

    if (qVal.trim()) params.set("q", qVal.trim());
    if (cName !== "all") params.set("carName", cName);
    if (cNum !== "all") params.set("carNumber", cNum);
    if (tVal !== "all") params.set("type", tVal);
    if (!isPendingQueue && sVal !== "all") params.set("status", sVal);

    const qs = params.toString();
    router.replace(qs ? `/records?${qs}` : "/records", { scroll: false });
  };

  const handleOpenFilterPanel = () => {
    setDraftCarName(appliedCarName);
    setDraftCarNumber(appliedCarNumber);
    setDraftType(appliedType);
    setDraftStatus(isPendingQueue ? "Pending" : appliedStatus);
    setFilterPanelOpen(true);
  };

  const handleDraftCarNameChange = (value: string) => {
    setDraftCarName(value);
    if (value === "all") {
      setDraftCarNumber("all");
      return;
    }
    const validNumbers = CARS_BY_MODEL[value as CarName] ?? [];
    if (
      draftCarNumber !== "all" &&
      !validNumbers.includes(draftCarNumber as never)
    ) {
      setDraftCarNumber("all");
    }
  };

  const handleApplyFilters = () => {
    setAppliedCarName(draftCarName);
    setAppliedCarNumber(draftCarNumber);
    setAppliedType(draftType);
    const finalStatus = isPendingQueue ? "Pending" : draftStatus;
    setAppliedStatus(finalStatus);
    setFilterPanelOpen(false);
    syncUrlParams({
      carName: draftCarName,
      carNumber: draftCarNumber,
      type: draftType,
      status: finalStatus,
    });
  };

  const handleClearAllFilters = () => {
    setAppliedCarName("all");
    setAppliedCarNumber("all");
    setAppliedType("all");
    const finalStatus = isPendingQueue ? "Pending" : "all";
    setAppliedStatus(finalStatus);
    setDraftCarName("all");
    setDraftCarNumber("all");
    setDraftType("all");
    setDraftStatus(finalStatus);
    syncUrlParams({
      carName: "all",
      carNumber: "all",
      type: "all",
      status: finalStatus,
    });
  };

  const results = searchAndFilterRecords(records, {
    query,
    carName: appliedCarName,
    carNumber: appliedCarNumber,
    type: appliedType,
    status: isPendingQueue ? "Pending" : appliedStatus,
  });

  const hasActiveFilters =
    appliedCarName !== "all" ||
    appliedCarNumber !== "all" ||
    appliedType !== "all" ||
    (!isPendingQueue && appliedStatus !== "all");

  const availableCarNumbersForDraft: string[] =
    draftCarName === "all"
      ? Object.values(CARS_BY_MODEL).flat()
      : CARS_BY_MODEL[draftCarName as CarName] ?? [];

  const handleReviewAndRouteClick = (recordId: string) => {
    if (
      activeDraft &&
      !(activeDraft.kind === "routing" && activeDraft.recordId === recordId)
    ) {
      setConflictTargetId(recordId);
      return;
    }
    router.push(`/records/${recordId}/check`);
  };

  const draftSummary = activeDraft
    ? getDraftSummaryText(activeDraft, (id) => getRecordById(id)?.code)
    : null;

  const totalPendingRecords = records.filter(
    (r) => r.status === "Pending"
  ).length;

  const renderRelevantDetail = (record: TrackingRecord) => {
    const daysLate = getDaysLate(record);
    if (isStored(record.status) && record.storage) {
      return (
        <div className="text-xs text-slate-600 mt-1.5">
          <span className="font-semibold text-slate-700">Storage: </span>
          {formatStorageAddress(record.storage)}
        </div>
      );
    }
    if (isRepairStatus(record.status)) {
      return (
        <div className="text-xs text-slate-600 mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>
            <span className="font-semibold text-slate-700">
              {record.status === "At CAD Workshop" || record.status === "P22"
                ? "Workshop: "
                : "Supplier: "}
            </span>
            {record.repair?.facilityName || record.status}
          </span>
          <span>·</span>
          <span>
            Due:{" "}
            {record.repair?.expectedReturnDate
              ? formatDisplayDate(record.repair.expectedReturnDate)
              : "Return date not recorded"}
          </span>
          {daysLate > 0 && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-red-100 text-red-800 font-bold">
              {daysLate} {daysLate === 1 ? "day late" : "days late"}
            </span>
          )}
        </div>
      );
    }
    if (record.status === "Reinstalled" && record.reinstallation) {
      return (
        <div className="text-xs text-emerald-800 font-medium mt-1.5">
          Reinstalled on {formatDisplayDate(record.reinstallation.date)}
        </div>
      );
    }
    return null;
  };

  return (
    <AppShell
      title={isPendingQueue ? "Pending validation" : "Records"}
      subtitle={
        isPendingQueue
          ? `${totalPendingRecords} ${
              totalPendingRecords === 1
                ? "item awaiting review"
                : "items awaiting review"
            }`
          : `${results.length} of ${records.length} tracked records`
      }
      backHref="/"
    >
      {/* Search & Filters row */}
      <div className="flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => {
              const nextQ = e.target.value;
              setQuery(nextQ);
              syncUrlParams({ q: nextQ });
            }}
            placeholder="Search code, part, description or car"
            aria-label="Search code, part, description or car"
            className="w-full h-10 pl-9 pr-8 rounded bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#dc2626] focus:ring-1 focus:ring-[#dc2626]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                syncUrlParams({ q: "" });
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleOpenFilterPanel}
          className={`h-10 px-3 rounded border text-xs font-semibold inline-flex items-center gap-1.5 transition shrink-0 ${
            hasActiveFilters
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
        </button>
      </div>

      {/* Mode switch pill between All Records and Pending validation */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="inline-flex rounded bg-slate-200/80 p-0.5 text-xs font-semibold">
          <Link
            href="/records"
            className={`px-2.5 py-1 rounded transition ${
              !isPendingQueue
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            All records ({records.length})
          </Link>
          {canReview && (
          <Link
            href="/records?queue=pending"
            className={`px-2.5 py-1 rounded transition ${
              isPendingQueue
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Pending validation ({totalPendingRecords})
          </Link>)}
        </div>
      </div>

      {/* Applied filters summary */}
      {hasActiveFilters && (
        <div className="mb-3 rounded bg-slate-100 border border-slate-200 px-3 py-2 flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="flex items-center gap-1.5 flex-wrap text-slate-700">
            <span className="font-semibold">Filtered by:</span>
            {appliedCarName !== "all" && (
              <span className="px-2 py-0.5 rounded bg-white border border-slate-300 font-medium">
                Car: {appliedCarName}
              </span>
            )}
            {appliedCarNumber !== "all" && (
              <span className="px-2 py-0.5 rounded bg-white border border-slate-300 font-medium">
                #{appliedCarNumber}
              </span>
            )}
            {appliedType !== "all" && (
              <span className="px-2 py-0.5 rounded bg-white border border-slate-300 font-medium capitalize">
                {appliedType}
              </span>
            )}
            {!isPendingQueue && appliedStatus !== "all" && (
              <span className="px-2 py-0.5 rounded bg-white border border-slate-300 font-medium">
                {statusDisplayLabel(appliedStatus as RecordStatus)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleClearAllFilters}
            className="font-semibold text-[#dc2626] hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Filter panel modal/drawer */}
      {filterPanelOpen && (
        <div className="mb-4 rounded-lg bg-white border border-slate-300 p-4 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-base text-slate-900">
              Filter records
            </h2>
            <button
              type="button"
              onClick={() => setFilterPanelOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Car name
              </label>
              <select
                value={draftCarName}
                onChange={(e) => handleDraftCarNameChange(e.target.value)}
                aria-label="Filter by car name"
                className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
              >
                <option value="all">All car models</option>
                <option value="CHATEAU">CHATEAU</option>
                <option value="MANOR">MANOR</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Car number
              </label>
              <select
                value={draftCarNumber}
                onChange={(e) => setDraftCarNumber(e.target.value)}
                aria-label="Filter by car number"
                className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
              >
                <option value="all">All car numbers</option>
                {availableCarNumbersForDraft.map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Type
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(["all", "individual", "box"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDraftType(t)}
                    className={`h-10 rounded border text-xs font-semibold capitalize ${
                      draftType === t
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                Status
              </label>
              {isPendingQueue ? (
                <div className="h-10 px-3 rounded bg-slate-100 border border-slate-200 text-sm text-slate-600 flex items-center">
                  Pending validation (fixed in queue)
                </div>
              ) : (
                <select
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value)}
                  aria-label="Filter by status"
                  className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
                >
                  <option value="all">All statuses</option>
                  {ALL_STATUSES.filter((st) => canReview || st !== "Pending").map((st) => (
                    <option key={st} value={st}>
                      {statusDisplayLabel(st)}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setFilterPanelOpen(false)}
              className="px-3.5 py-2 rounded border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyFilters}
              className="px-4 py-2 rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold"
            >
              Show results
            </button>
          </div>
        </div>
      )}

      {/* Results list or empty state */}
      {results.length === 0 ? (
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center">
          {isPendingQueue && !query && !hasActiveFilters ? (
            <>
              <h2 className="font-display font-bold text-base text-slate-900 mb-1">
                No records awaiting validation
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                All pending entries have been reviewed and routed.
              </p>
              <div className="flex items-center justify-center gap-2">
                <Link
                  href="/records"
                  className="px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
                >
                  View all records
                </Link>
                <Link
                  href="/"
                  className="px-4 py-2 rounded border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
                >
                  Home
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display font-bold text-base text-slate-900 mb-1">
                No matching records
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                {query
                  ? `No records matched "${query}".`
                  : "No records matched the selected filters."}
              </p>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      syncUrlParams({ q: "" });
                    }}
                    className="px-3.5 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
                  >
                    Clear search
                  </button>
                )}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleClearAllFilters}
                    className="px-3.5 py-2 rounded border border-slate-300 bg-white text-slate-700 text-xs font-semibold"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {results.map(({ record, matchedContentEntry }) => {
            const daysLate = getDaysLate(record);
            const isBox = record.type === "box";
            const visibleContents = isBox
              ? record.contents.slice(0, 2)
              : record.contents.slice(0, 1);
            const extraCount = isBox
              ? Math.max(0, record.contents.length - 2)
              : 0;

            const recordHref = `/records/${record.id}${
              isPendingQueue ? "?from=pending" : ""
            }`;

            return (
              <article
                key={record.id}
                className="rounded-lg bg-white border border-slate-200 p-4 transition hover:border-slate-300"
              >
                {/* Top row: Code + Type badge + Date/Status */}
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <Link
                      href={recordHref}
                      className="font-display font-bold text-base text-slate-900 hover:text-[#dc2626] underline-offset-2 hover:underline tabular-nums"
                    >
                      {record.code}
                    </Link>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                      {isBox
                        ? `Box · ${record.contents.length} ${
                            record.contents.length === 1
                              ? "content"
                              : "contents"
                          }`
                        : "Individual"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isPendingQueue && (
                      <StatusBadge status={record.status} daysLate={daysLate} />
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {formatShortDate(record.createdAt)}
                    </span>
                  </div>
                </div>

                {/* Car & Origin */}
                <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-2.5">
                  <Train className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                  <span className="font-medium text-slate-800">
                    {formatOriginSummary(record.origin)}
                  </span>
                </div>

                {/* Part or box contents preview */}
                <Link
                  href={recordHref}
                  className="block rounded bg-slate-50 border border-slate-200/80 p-2.5 text-xs text-slate-800 hover:bg-slate-100/70 transition"
                >
                  {isBox ? (
                    <div className="flex flex-col gap-1">
                      {visibleContents.map((entry) => (
                        <div key={entry.id} className="leading-snug">
                          {entry.partNumber ? (
                            <span className="font-semibold text-slate-900 tabular-nums">
                              {entry.partNumber}
                            </span>
                          ) : (
                            <span className="font-semibold text-slate-700">
                              Manual entry
                            </span>
                          )}{" "}
                          <span className="text-slate-700">
                            {entry.description}
                          </span>
                        </div>
                      ))}
                      {extraCount > 0 && (
                        <div className="text-[11px] font-semibold text-slate-500">
                          +{extraCount} more
                        </div>
                      )}
                      {matchedContentEntry && query.trim() && (
                        <div className="mt-1 pt-1 border-t border-slate-200 text-[11px] font-semibold text-sky-800">
                          Matched inside box:{" "}
                          {matchedContentEntry.partNumber
                            ? `${matchedContentEntry.partNumber} — `
                            : ""}
                          {matchedContentEntry.description}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="leading-snug">
                      <span className="font-medium text-slate-900">
                        {visibleContents[0]?.description}
                      </span>{" "}
                      {visibleContents[0]?.partNumber ? (
                        <span className="text-slate-600 font-semibold tabular-nums">
                          ({visibleContents[0].partNumber})
                        </span>
                      ) : (
                        <span className="text-slate-500">(Manual entry)</span>
                      )}
                    </div>
                  )}
                </Link>

                {/* Relevant detail for non-pending records */}
                {renderRelevantDetail(record)}

                {/* Pending validation direct action */}
                {record.status === "Pending" && canReview && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => handleReviewAndRouteClick(record.id)}
                      className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-2.5 px-4 text-xs uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <span>Review &amp; route</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <DraftConflictModal
        open={Boolean(conflictTargetId)}
        onClose={() => setConflictTargetId(null)}
        onResume={() => {
          setConflictTargetId(null);
          if (draftSummary) {
            router.push(draftSummary.resumeHref);
          }
        }}
        onDiscardAndProceed={() => {
          const target = conflictTargetId;
          setConflictTargetId(null);
          discardActiveDraft();
          if (target) {
            router.push(`/records/${target}/check`);
          }
        }}
      />
    </AppShell>
  );
}

export default function RecordsPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Records">
          <div className="text-sm text-slate-500 py-8 text-center">
            Loading records...
          </div>
        </AppShell>
      }
    >
      <RecordsContent />
    </Suspense>
  );
}
