"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Eye, Train } from "lucide-react";
import { AppShell, StatusBadge } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import {
  decodeRecordSnapshot,
  formatOriginLocationOnly,
  formatStorageAddress,
} from "@/lib/seeds";
import { TrackingRecord } from "@/lib/types";

function OpenSharedRecordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    hydrated,
    importSharedRecord,
    setFlashMessage,
  } = useDemoStore();

  const [invalidLink, setInvalidLink] = useState(false);
  const [conflictSnapshot, setConflictSnapshot] =
    useState<TrackingRecord | null>(null);
  const [localConflictRecord, setLocalConflictRecord] =
    useState<TrackingRecord | null>(null);
  const [viewingSharedPreview, setViewingSharedPreview] = useState(false);

  useEffect(() => {
    if (!hydrated) return;

    let rawParam = searchParams.get("s") ?? "";
    if (!rawParam && typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace(/^#/, "");
      const hashParams = new URLSearchParams(hash);
      rawParam = hashParams.get("s") ?? hash;
    }

    const decoded = decodeRecordSnapshot(rawParam);
    if (!decoded) {
      setInvalidLink(true);
      return;
    }

    const result = importSharedRecord(decoded, false);
    if (result.status === "imported") {
      setFlashMessage(
        "Shared demo copy · Changes stay on this device.",
        "info"
      );
      router.replace(`/records/${result.record.id}`);
    } else {
      setConflictSnapshot(decoded);
      setLocalConflictRecord(result.record);
    }
  }, [hydrated, searchParams, importSharedRecord, router, setFlashMessage]);

  const handleUseSharedCopy = () => {
    if (!conflictSnapshot) return;
    const res = importSharedRecord(conflictSnapshot, true);
    setFlashMessage(
      "Shared demo copy · Changes stay on this device.",
      "info"
    );
    router.replace(`/records/${res.record.id}`);
  };

  // S23: Invalid or damaged shared link
  if (invalidLink) {
    return (
      <AppShell
        title="This demo record could not be opened"
        subtitle="The shared link is incomplete or damaged."
        backHref="/records"
      >
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6 text-amber-700" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">
              This demo record could not be opened
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              The QR link may have been truncated when copied. You can try the
              sample box, browse records on this device, or return Home.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            <Link
              href="/records/R02"
              className="w-full sm:w-auto px-4 py-2.5 rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-semibold"
            >
              Try sample box
            </Link>
            <Link
              href="/records"
              className="w-full sm:w-auto px-4 py-2.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
            >
              Records
            </Link>
            <Link
              href="/"
              className="w-full sm:w-auto px-4 py-2.5 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
            >
              Home
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  // S03-Q conflict variant: local browser already has locally edited version with same stable ID
  if (conflictSnapshot && localConflictRecord) {
    return (
      <AppShell
        title="Local edits found for this record"
        subtitle="Shared demo copy · Changes stay on this device."
        backHref={`/records/${localConflictRecord.id}`}
      >
        <div className="rounded-lg bg-amber-50 border border-amber-300 p-4 mb-4 text-xs text-amber-950">
          <div className="font-bold text-sm mb-1">
            This device already has local changes for {localConflictRecord.code}
          </div>
          <p>
            Your local version was kept by default so your changes are not
            silently overwritten.
          </p>
        </div>

        {viewingSharedPreview && (
          <section className="rounded-lg bg-white border-2 border-sky-400 p-4 mb-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-800">
                Shared copy preview ({conflictSnapshot.code})
              </span>
              <StatusBadge status={conflictSnapshot.status} />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-700">
              <Train className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span>
                {conflictSnapshot.origin.carName}{" "}
                {conflictSnapshot.origin.carNumber} ·{" "}
                {formatOriginLocationOnly(conflictSnapshot.origin)}
              </span>
            </div>

            {conflictSnapshot.storage && (
              <div className="text-xs text-slate-700">
                <span className="font-semibold">Storage: </span>
                {formatStorageAddress(conflictSnapshot.storage)}
              </div>
            )}

            <div className="space-y-1 pt-1 border-t border-slate-200">
              {conflictSnapshot.contents.map((c) => (
                <div key={c.id} className="text-xs text-slate-800">
                  <span className="font-bold tabular-nums">
                    {c.partNumber || "Manual entry"}
                  </span>{" "}
                  — {c.description}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-col gap-2.5">
          <Link
            href={`/records/${localConflictRecord.id}`}
            className="w-full rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-4 text-sm text-center transition"
          >
            Keep local version and open record
          </Link>

          {!viewingSharedPreview && (
            <button
              type="button"
              onClick={() => setViewingSharedPreview(true)}
              className="w-full rounded bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
            >
              <Eye className="w-4 h-4 text-sky-700" />
              <span>View shared copy</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleUseSharedCopy}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Use this shared copy</span>
          </button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Opening shared record..." backHref="/records">
      <div className="rounded-lg bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
        Loading shared demo copy...
      </div>
    </AppShell>
  );
}

export default function OpenSharedRecordPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Opening shared record...">
          <div className="text-sm text-slate-500 py-8 text-center">
            Opening shared link...
          </div>
        </AppShell>
      }
    >
      <OpenSharedRecordContent />
    </Suspense>
  );
}
