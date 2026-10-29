"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  FileBarChart2,
  Home,
  Info,
  MoreHorizontal,
  QrCode,
  BookOpen,
  X,
} from "lucide-react";
import { useDemoStore } from "@/lib/store";
import { isStored } from "@/lib/workflow";
import {
  ActiveDraft,
  RecordStatus,
} from "@/lib/types";
import { formatOriginSummary, statusDisplayLabel } from "@/lib/seeds";

export function StatusBadge({
  status,
  daysLate = 0,
}: {
  status: RecordStatus;
  daysLate?: number;
}) {
  const label = statusDisplayLabel(status);
  let styleClass =
    "bg-slate-100 text-slate-700 border-slate-300";

  if (status === "Pending") {
    styleClass = "bg-amber-50 text-amber-800 border-amber-300";
  } else if (isStored(status)) {
    styleClass = "bg-sky-50 text-sky-800 border-sky-300";
  } else if (status === "Reinstalled") {
    styleClass = "bg-emerald-50 text-emerald-800 border-emerald-300";
  } else if (
    status === "At Supplier" ||
    status === "At CAD Workshop" ||
    status === "P22" ||
    status === "P77"
  ) {
    styleClass =
      daysLate > 0
        ? "bg-red-50 text-red-800 border-red-300"
        : "bg-amber-50 text-amber-800 border-amber-300";
  } else if (status === "Salvage" || status === "Trash") {
    styleClass = "bg-slate-100 text-slate-700 border-slate-300";
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-semibold border ${styleClass}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function getDraftSummaryText(
  draft: ActiveDraft,
  getRecordCode?: (id: string) => string | undefined
): {
  title: string;
  subtitle: string;
  stageLabel: string;
  resumeHref: string;
} {
  if (draft.kind === "new-entry") {
    const typeName = draft.isList ? "List" : draft.recordType === "box" ? "Box" : "Individual part";
    const originText = formatOriginSummary(draft.origin);
    const title = `${typeName} · ${originText}`;
    const count = draft.contents.length;
    const subtitle =
      draft.recordType === "box"
        ? count > 0
          ? `${count} ${count === 1 ? "content" : "contents"} selected`
          : "Selecting box contents"
        : count > 0
        ? `${draft.contents[0].partNumber ? `${draft.contents[0].partNumber} · ` : ""}${draft.contents[0].description}`
        : "Origin step in progress";

    let stageLabel = "1 of 3 · Origin";
    let resumeHref = "/add/origin";
    if (draft.stage === "type") {
      stageLabel = "Type selection";
      resumeHref = "/add";
    } else if (draft.stage === "origin") {
      stageLabel = "1 of 3 · Origin";
      resumeHref = "/add/origin";
    } else if (draft.stage === "picker") {
      stageLabel =
        draft.recordType === "box" ? "2 of 3 · Contents" : "2 of 3 · Part";
      resumeHref = "/add/parts";
    } else if (draft.stage === "review") {
      stageLabel = "3 of 3 · Review";
      resumeHref = "/add/review";
    }
    if (draft.stage === "qa") { stageLabel = "3 of 3 · Review"; resumeHref = "/add/review"; }
    if (draft.isList && (draft.stage === "list" || draft.stage === "picker")) { stageLabel = "1 of 3 · Parts"; resumeHref = "/add/list"; }
    if (draft.isList && draft.stage === "origin") stageLabel = "2 of 3 · Shared origin";
    return { title, subtitle, stageLabel, resumeHref };
  }

  const code = getRecordCode?.(draft.recordId) ?? draft.recordId;
  let resumeHref = `/records/${draft.recordId}/check`;
  let stageLabel = "Review & route";
  if (draft.stage === "destination") {
    resumeHref = `/records/${draft.recordId}/destination`;
    stageLabel = "Destination";
  } else if (draft.stage === "storage") {
    resumeHref = `/records/${draft.recordId}/storage`;
    stageLabel = "Storage location";
  } else if (draft.stage === "repair") {
    resumeHref = `/records/${draft.recordId}/repair`;
    stageLabel = "Repair details";
  } else if (draft.stage === "confirm") {
    resumeHref = `/records/${draft.recordId}/confirm`;
    stageLabel = "Review routing";
  }
  return {
    title: `Routing · ${code}`,
    subtitle: draft.destination
      ? `Destination: ${draft.destination}`
      : "Checking identification",
    stageLabel,
    resumeHref,
  };
}

export function DraftConflictModal({
  open,
  onClose,
  onResume,
  onDiscardAndProceed,
}: {
  open: boolean;
  onClose: () => void;
  onResume: () => void;
  onDiscardAndProceed: () => void;
}) {
  const { activeDraft, getRecordById } = useDemoStore();
  if (!open || !activeDraft) return null;

  const summary = getDraftSummaryText(
    activeDraft,
    (id) => getRecordById(id)?.code
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="w-full max-w-md rounded-lg bg-white border border-slate-200 p-5 shadow-xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
          Draft in progress
        </div>
        <h2 className="text-lg font-bold text-slate-900 mb-2">
          You have an unfinished form
        </h2>
        <div className="rounded bg-slate-50 border border-slate-200 p-3 mb-4">
          <div className="text-sm font-semibold text-slate-900">
            {summary.title}
          </div>
          <div className="text-xs text-slate-600 mt-0.5">
            {summary.stageLabel} · {summary.subtitle}
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full rounded bg-[#0f172a] hover:bg-slate-800 text-white font-semibold py-2.5 px-4 text-sm transition"
          >
            Resume draft
          </button>
          <button
            type="button"
            onClick={onDiscardAndProceed}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-2.5 px-4 text-sm transition"
          >
            Discard draft and start this action
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium py-2 px-4 text-sm transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  stepIndicator?: string;
  stepProgress?: 1 | 2 | 3 | 4;
  stepCount?: 3 | 4;
  backHref?: string;
  onBack?: () => void;
  backLabel?: string;
  focusedForm?: boolean;
  rightAction?: React.ReactNode;
}

export function AppShell({
  children,
  title,
  subtitle,
  stepIndicator,
  stepProgress,
  stepCount = 3,
  backHref,
  onBack,
  backLabel = "Back",
  focusedForm = false,
  rightAction,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { flash, clearFlashMessage, role, logOut, persistenceError } = useDemoStore();
  const [moreOpen, setMoreOpen] = useState(false);

  const isHomeActive = pathname === "/";
  const isRecordsActive = pathname.startsWith("/records");
  const isScanActive = pathname.startsWith("/scan");
  const isMoreActive =
    pathname.startsWith("/reports") ||
    pathname.startsWith("/reference") ||
    pathname.startsWith("/about");

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (backHref) {
      router.push(backHref);
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/records");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-[#0f172a]">
      {/* Global top bar */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="bg-slate-900 text-white">
          <div className="max-w-3xl mx-auto px-4 py-1.5 flex items-center justify-between text-xs">
            <span>Demo role: <strong>{role}</strong></span>
            <button onClick={() => { logOut(); router.push("/"); }} className="font-semibold px-2 py-1 rounded hover:bg-slate-700">Log out</button>
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 min-w-0 group"
              aria-label="Go to Home"
            >
              <span className="w-8 h-8 rounded bg-[#dc2626] text-white font-bold text-xs flex items-center justify-center tracking-tight shrink-0">
                CAD
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-xs sm:text-sm tracking-tight text-slate-900 truncate">
                    CAD RAILWAY INDUSTRIES
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-300">
                    Demo
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Project Sleeper · Tagging Suite
                </div>
              </div>
            </Link>
          </div>

          {/* Desktop compact top navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1"
          >
            <Link
              href="/"
              className={`px-2.5 py-1.5 rounded text-xs font-semibold transition ${
                isHomeActive
                  ? "bg-[#dc2626] text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Home
            </Link>
            <Link
              href="/records"
              className={`px-2.5 py-1.5 rounded text-xs font-semibold transition ${
                isRecordsActive
                  ? "bg-[#dc2626] text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Records
            </Link>
            <Link
              href="/scan"
              className={`px-2.5 py-1.5 rounded text-xs font-semibold transition ${
                isScanActive
                  ? "bg-[#dc2626] text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Scan
            </Link>
            <Link
              href="/reports"
              className={`px-2.5 py-1.5 rounded text-xs font-semibold transition ${
                pathname.startsWith("/reports")
                  ? "bg-[#dc2626] text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Reports
            </Link>
            <Link
              href="/reference"
              className={`px-2.5 py-1.5 rounded text-xs font-semibold transition ${
                pathname.startsWith("/reference")
                  ? "bg-[#dc2626] text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              Reference data
            </Link>
            <Link
              href="/about"
              className={`px-2.5 py-1.5 rounded text-xs font-semibold transition ${
                pathname.startsWith("/about")
                  ? "bg-[#dc2626] text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              About
            </Link>
          </nav>
        </div>

        {/* Focused form sub-bar or page sub-header */}
        {(focusedForm || backHref || onBack || stepIndicator) && (
          <div className="bg-slate-50 border-t border-slate-200">
            <div className="max-w-3xl mx-auto px-4 py-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 py-1 px-2 -ml-2 rounded hover:bg-slate-200/60 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{backLabel}</span>
              </button>

              {stepIndicator && (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <span className="w-2 h-2 rounded-full bg-[#dc2626]" />
                  <span>{stepIndicator}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {rightAction}
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 py-1 px-2 rounded border border-slate-300 bg-white hover:bg-slate-50 transition"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </Link>
              </div>
            </div>

            {stepProgress && (
              <div className="max-w-3xl mx-auto px-4 pb-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${stepCount}, 1fr)` }}>
                {Array.from({ length: stepCount }, (_, i) => i + 1).map((idx) => (
                  <div
                    key={idx}
                    className={`h-1 rounded-full ${
                      idx <= stepProgress ? "bg-[#dc2626]" : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main content container */}
      <main
        className={`flex-1 w-full max-w-3xl mx-auto px-4 pt-4 ${
          focusedForm ? "pb-10" : "pb-24 md:pb-12"
        }`}
      >
        {persistenceError && <p role="alert" className="no-print mb-4 p-3 rounded border border-red-300 bg-red-50 text-sm text-red-800">This device is out of browser storage. Changes are visible now but could not be saved for your next visit. Remove a validation photo to free space.</p>}
        {flash && (
          <div
            role="status"
            className={`no-print mb-4 rounded-lg border px-3.5 py-3 flex items-center justify-between gap-3 ${
              flash.tone === "info"
                ? "bg-sky-50 border-sky-300 text-sky-900"
                : "bg-emerald-50 border-emerald-300 text-emerald-900"
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{flash.text}</span>
            </div>
            <button
              type="button"
              onClick={clearFlashMessage}
              className="p-1 rounded hover:bg-black/5 text-current"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {(title || subtitle) && (
          <div className="no-print mb-4">
            {title && (
              <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>
            )}
          </div>
        )}

        {children}
      </main>

      {/* Mobile More sheet */}
      {moreOpen && (
        <div className="no-print fixed inset-0 z-40 md:hidden flex flex-col justify-end bg-slate-900/40">
          <div className="bg-white rounded-t-xl border-t border-slate-200 p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
              <span className="font-display font-bold text-base text-slate-900">
                More
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-1.5 rounded text-slate-500 hover:bg-slate-100"
                aria-label="Close More menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                href="/reports"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <FileBarChart2 className="w-5 h-5 text-[#dc2626]" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Reports
                  </div>
                  <div className="text-xs text-slate-600">
                    Tracked totals, status breakdown and late repairs
                  </div>
                </div>
              </Link>
              <Link
                href="/reference"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <BookOpen className="w-5 h-5 text-sky-700" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Reference data
                  </div>
                  <div className="text-xs text-slate-600">
                    Seeded cars, origins, parts catalogue and storage addresses
                  </div>
                </div>
              </Link>
              <Link
                href="/about"
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <Info className="w-5 h-5 text-slate-700" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    About this demo
                  </div>
                  <div className="text-xs text-slate-600">
                    Demo notes and reset demo data
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Mobile bottom navigation */}
      {!focusedForm && (
        <nav
          aria-label="Bottom navigation"
          className="no-print fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 md:hidden"
        >
          <div className="grid grid-cols-4 h-16">
            <Link
              href="/"
              className={`flex flex-col items-center justify-center gap-1 text-xs font-semibold ${
                isHomeActive ? "text-[#dc2626]" : "text-slate-600"
              }`}
            >
              <Home className="w-5 h-5" />
              <span>Home</span>
            </Link>
            <Link
              href="/records"
              className={`flex flex-col items-center justify-center gap-1 text-xs font-semibold ${
                isRecordsActive ? "text-[#dc2626]" : "text-slate-600"
              }`}
            >
              <Box className="w-5 h-5" />
              <span>Records</span>
            </Link>
            <Link
              href="/scan"
              className={`flex flex-col items-center justify-center gap-1 text-xs font-semibold ${
                isScanActive ? "text-[#dc2626]" : "text-slate-600"
              }`}
            >
              <QrCode className="w-5 h-5" />
              <span>Scan</span>
            </Link>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className={`flex flex-col items-center justify-center gap-1 text-xs font-semibold ${
                isMoreActive || moreOpen ? "text-[#dc2626]" : "text-slate-600"
              }`}
            >
              <MoreHorizontal className="w-5 h-5" />
              <span>More</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
