"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ChevronRight, Train } from "lucide-react";
import { AppShell, StatusBadge } from "@/components/AppShell";
import { ColumnChart } from "@/components/ColumnChart";
import { reportColumns } from "@/lib/workflow";
import { useDemoStore } from "@/lib/store";
import {
  ALL_STATUSES,
  CARS_BY_MODEL,
  formatDisplayDate,
  getDaysLate,
  isRecordLate,
  statusDisplayLabel,
} from "@/lib/seeds";
import { CarName, RecordStatus } from "@/lib/types";

export default function ReportsPage() {
  const { records, canReview } = useDemoStore();

  const [carName, setCarName] = useState<string>("all");
  const [carNumber, setCarNumber] = useState<string>("all");

  const handleCarNameChange = (nextModel: string) => {
    setCarName(nextModel);
    if (nextModel === "all") {
      setCarNumber("all");
      return;
    }
    const validNums = CARS_BY_MODEL[nextModel as CarName] ?? [];
    if (carNumber !== "all" && !validNums.includes(carNumber as never)) {
      setCarNumber("all");
    }
  };

  const availableCarNumbers =
    carName === "all"
      ? Object.values(CARS_BY_MODEL).flat()
      : CARS_BY_MODEL[carName as CarName] ?? [];

  const scopedRecords = records.filter((r) => {
    if (carName !== "all" && r.origin.carName !== carName) return false;
    if (carNumber !== "all" && r.origin.carNumber !== carNumber) return false;
    return true;
  });

  const totalCount = scopedRecords.length;
  const pendingCount = scopedRecords.filter(
    (r) => r.status === "Pending"
  ).length;
  const lateRecords = scopedRecords.filter((r) => isRecordLate(r));
  const lateCount = lateRecords.length;
  const reinstalledCount = scopedRecords.filter(
    (r) => r.status === "Reinstalled"
  ).length;
  const reinstalledPct =
    totalCount > 0 ? `${Math.round((reinstalledCount / totalCount) * 100)}%` : "—";

  const buildRecordsHref = (extra: {
    status?: RecordStatus;
    cName?: string;
    cNum?: string;
    queue?: string;
  }) => {
    const params = new URLSearchParams();
    if (!canReview && (extra.queue === "pending" || extra.status === "Pending")) return "/records";
    if (extra.queue) {
      params.set("queue", extra.queue);
    }
    const targetCarName = extra.cName ?? carName;
    const targetCarNum = extra.cNum ?? carNumber;
    if (targetCarName !== "all") params.set("carName", targetCarName);
    if (targetCarNum !== "all") params.set("carNumber", targetCarNum);
    if (extra.status && !extra.queue) params.set("status", extra.status);
    const qs = params.toString();
    return qs ? `/records?${qs}` : "/records";
  };

  const scopeDescription =
    carName === "all" && carNumber === "all"
      ? "All cars (Project Sleeper)"
      : carNumber !== "all"
      ? `${carName !== "all" ? carName : "Car"} ${carNumber}`
      : `${carName} (all numbers)`;

  const allCarsList = Object.entries(CARS_BY_MODEL).flatMap(([model, numbers]) =>
    numbers.map((number) => ({ carName: model as CarName, carNumber: number }))
  ).filter((car) => scopedRecords.some((record) => record.origin.carNumber === car.carNumber));


  return (
    <AppShell
      title="Reports"
      subtitle="Live overview of tracked components and boxes."
      backHref="/"
    >
      {/* Scope filter bar */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <div className="text-xs">
            <span className="font-semibold uppercase tracking-wider text-slate-500">
              Report scope:{" "}
            </span>
            <span className="font-bold text-slate-900">{scopeDescription}</span>
          </div>
          {(carName !== "all" || carNumber !== "all") && (
            <button
              type="button"
              onClick={() => {
                setCarName("all");
                setCarNumber("all");
              }}
              className="text-xs font-semibold text-[#dc2626] hover:underline"
            >
              Clear car filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="report-car-name"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
            >
              Car name
            </label>
            <select
              id="report-car-name"
              value={carName}
              onChange={(e) => handleCarNameChange(e.target.value)}
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
            >
              <option value="all">All car models</option>
              <option value="CHATEAU">CHATEAU</option>
              <option value="MANOR">MANOR</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="report-car-number"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1"
            >
              Car number
            </label>
            <select
              id="report-car-number"
              value={carNumber}
              onChange={(e) => setCarNumber(e.target.value)}
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
            >
              <option value="all">All car numbers</option>
              {availableCarNumbers.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <ColumnChart title="Parts overview" columns={reportColumns(scopedRecords)} note="A box counts as one record. P22 and P77 include repairs in progress. Stored routes count under both Stored and their destination; Late is also counted in its repair route." />
      <ColumnChart title="Records per car" columns={allCarsList.map((car) => ({ label: car.carNumber, count: scopedRecords.filter((record) => record.origin.carNumber === car.carNumber).length }))} />

      {totalCount === 0 ? (
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center mb-4">
          <div className="font-display font-bold text-base text-slate-900 mb-1">
            0 records
          </div>
          <p className="text-xs text-slate-600 mb-3">
            Reinstalled percentage: —
          </p>
          <button
            type="button"
            onClick={() => {
              setCarName("all");
              setCarNumber("all");
            }}
            className="px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
          >
            Clear filter
          </button>
        </div>
      ) : (
        <>
          {/* 4 overview metric cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-2">
            <Link
              href={buildRecordsHref({})}
              className="rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-3.5 transition"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Tracked records
              </div>
              <div className="font-display font-bold text-2xl text-slate-900 tabular-nums mt-1">
                {totalCount}
              </div>
            </Link>

            <Link
              href={buildRecordsHref({ status: "Pending", queue: "pending" })}
              className="rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-3.5 transition"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                Pending validation
              </div>
              <div className="font-display font-bold text-2xl text-amber-900 tabular-nums mt-1">
                {pendingCount}
              </div>
            </Link>

            <Link
              href={buildRecordsHref({ status: "At Supplier" })}
              className="rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-3.5 transition"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                Late repairs
              </div>
              <div className="font-display font-bold text-2xl text-[#dc2626] tabular-nums mt-1">
                {lateCount}
              </div>
            </Link>

            <Link
              href={buildRecordsHref({ status: "Reinstalled" })}
              className="rounded-lg bg-white hover:bg-slate-50 border border-slate-200 p-3.5 transition"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                Reinstalled
              </div>
              <div className="font-display font-bold text-lg sm:text-xl text-emerald-900 tabular-nums mt-1">
                {reinstalledCount} of {totalCount} · {reinstalledPct}
              </div>
            </Link>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            A box counts as one tracked record.
          </p>

          {/* Late repairs actionable list */}
          {lateRecords.length > 0 && (
            <section className="rounded-lg bg-white border border-red-200 p-4 mb-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-800 mb-2.5">
                <AlertTriangle className="w-4 h-4 text-[#dc2626]" />
                <span>Late repairs ({lateRecords.length})</span>
              </div>
              <div className="space-y-2">
                {lateRecords.map((rec) => {
                  const daysLate = getDaysLate(rec);
                  return (
                    <Link
                      key={rec.id}
                      href={`/records/${rec.id}`}
                      className="block rounded border border-red-200 bg-red-50/40 hover:bg-red-50 p-3 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-slate-900 tabular-nums">
                          {rec.code}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 text-xs font-bold">
                          {daysLate} {daysLate === 1 ? "day late" : "days late"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 mt-1 flex flex-wrap gap-x-2">
                        <span>
                          <strong>Responsible:</strong>{" "}
                          {rec.repair?.responsiblePerson}
                        </span>
                        <span>·</span>
                        <span>
                          <strong>Due:</strong>{" "}
                          {formatDisplayDate(rec.repair?.expectedReturnDate)}
                        </span>
                        {rec.repair?.facilityName && (
                          <>
                            <span>·</span>
                            <span>{rec.repair.facilityName}</span>
                          </>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Status breakdown (all 9 statuses) */}
          <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
            <h2 className="font-display font-bold text-base text-slate-900 mb-2.5">
              Status breakdown
            </h2>
            <div className="divide-y divide-slate-200">
              {ALL_STATUSES.map((status) => {
                const count = scopedRecords.filter(
                  (r) => r.status === status
                ).length;
                return (
                  <Link
                    key={status}
                    href={buildRecordsHref({ status })}
                    className="py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 px-2 -mx-2 rounded transition"
                  >
                    <div className="flex items-center gap-2">
                      <StatusBadge status={status} />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-slate-900 tabular-nums">
                        {count}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Car breakdown */}
          <section className="rounded-lg bg-white border border-slate-200 p-4">
            <h2 className="font-display font-bold text-base text-slate-900 mb-2.5">
              Car breakdown
            </h2>
            <div className="divide-y divide-slate-200">
              {allCarsList.map((c) => {
                const count = scopedRecords.filter(
                  (r) =>
                    r.origin.carName === c.carName &&
                    r.origin.carNumber === c.carNumber
                ).length;
                return (
                  <Link
                    key={`${c.carName}-${c.carNumber}`}
                    href={buildRecordsHref({
                      cName: c.carName,
                      cNum: c.carNumber,
                    })}
                    className="py-2.5 flex items-center justify-between gap-2 hover:bg-slate-50 px-2 -mx-2 rounded transition"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <Train className="w-4 h-4 text-sky-700" />
                      <span>
                        {c.carName} {c.carNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm text-slate-900 tabular-nums">
                        {count}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}
    </AppShell>
  );
}
