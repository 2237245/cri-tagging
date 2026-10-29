"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  Printer,
  Train,
  Warehouse,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import {
  encodeRecordSnapshot,
  formatOriginLocationOnly,
  formatStorageAddress,
} from "@/lib/seeds";
import { IdentificationLabel } from "@/components/IdentificationLabel";
import { RecordStatus } from "@/lib/types";
import { isStored } from "@/lib/workflow";

function getDestinationLabelText(status: RecordStatus): string | null {
  switch (status) {
    case "Pending":
      return null;
    case "Stored":
      return "Storage";
    case "P22-Storage":
    case "P77-Storage":
    case "Salvage-Storage":
    case "Trash-Storage":
      return status;
    case "P22":
    case "At CAD Workshop":
      return "P22";
    case "P77":
    case "At Supplier":
      return "P77";
    case "Salvage":
      return "Salvage";
    case "Trash":
      return "Trash";
    case "Reinstalled":
      return null;
  }
}

export default function RecordLabelPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { getRecordById } = useDemoStore();

  const record = getRecordById(params.id);
  const [activeTab, setActiveTab] = useState<"id" | "destination">("id");
  const [copied, setCopied] = useState(false);

  const encodedSnapshot = useMemo(() => {
    if (!record) return "";
    return encodeRecordSnapshot(record);
  }, [record]);

  const portableRelativeUrl = useMemo(() => {
    if (!encodedSnapshot) return "";
    return `/open?s=${encodedSnapshot}`;
  }, [encodedSnapshot]);

  const portableFullUrl = useMemo(() => {
    if (!encodedSnapshot) return "";
    if (typeof window === "undefined") {
      return `https://sleeper-tagging-demo.local/open?s=${encodedSnapshot}`;
    }
    return `${window.location.origin}/open?s=${encodedSnapshot}`;
  }, [encodedSnapshot]);

  if (!record) {
    return (
      <AppShell title="View label" backHref="/records">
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

  const destinationRouteText = getDestinationLabelText(record.status);
  const isBox = record.type === "box";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(portableFullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <AppShell
      title="Label preview"
      subtitle="Print or share this portable demo label."
      backHref={`/records/${record.id}`}
      backLabel="Back"
      focusedForm
    >
      {searchParams.get("created") && <p className="no-print mb-4 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm font-semibold text-sky-900">Tag created. Print and attach the label.</p>}
      {/* Switch between Identification label and Destination label */}
      <div className="no-print mb-4 flex items-center justify-between gap-2 flex-wrap">
        <div className="inline-flex rounded bg-slate-200/80 p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("id")}
            className={`px-3 py-1.5 rounded transition ${
              activeTab === "id"
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Identification label
          </button>
          {destinationRouteText ? (
            <button
              type="button"
              onClick={() => setActiveTab("destination")}
              className={`px-3 py-1.5 rounded transition ${
                activeTab === "destination"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Destination label ({destinationRouteText})
            </button>
          ) : (
            <span className="px-3 py-1.5 text-slate-400">
              Destination label (not offered for {record.status})
            </span>
          )}
        </div>
      </div>

      {/* Printable Label Card */}
      {activeTab === "id" || !destinationRouteText ? (
        <IdentificationLabel record={record} />
      ) : (
        <section
          aria-label="Destination label"
          className="print-only-card rounded-lg bg-white border-2 border-slate-900 p-5 mb-5"
        >
          <div className="flex items-center justify-between border-b border-slate-300 pb-3 mb-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Project Sleeper · Destination label
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#dc2626] mt-0.5">
                Route tag
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-xs font-bold">
              CAD
            </span>
          </div>

          <div className="mb-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Destination route
            </div>
            <div className="font-display font-bold text-3xl text-[#dc2626] mt-0.5">
              {destinationRouteText}
            </div>
          </div>

          <div className="mb-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Tracking code
            </div>
            <div className="font-display font-bold text-xl text-slate-900 tabular-nums mt-0.5">
              {record.code}
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-700 mb-3">
            <Train className="w-3.5 h-3.5 text-sky-700 shrink-0" />
            <span>
              Origin: {record.origin.carName} {record.origin.carNumber} ·{" "}
              {formatOriginLocationOnly(record.origin)}
            </span>
          </div>

          {isStored(record.status) && record.storage && (
            <div className="rounded bg-slate-50 border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                <Warehouse className="w-3.5 h-3.5 text-sky-700" />
                <span>Storage address</span>
              </div>
              <div className="text-sm font-bold text-slate-900">
                {formatStorageAddress(record.storage)}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Non-print actions */}
      <div className="no-print flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
        >
          <Printer className="w-4 h-4" />
          <span>Print label</span>
        </button>

        {isBox && <Link href={`/records/${record.id}/contents`} className="w-full rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold py-3 px-4 text-sm text-center">Print box contents</Link>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopyLink}
            className="w-full rounded bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => router.push(portableRelativeUrl)}
            className="w-full rounded bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <ExternalLink className="w-4 h-4 text-sky-700" />
            <span>Open record</span>
          </button>
        </div>

        <Link
          href={`/records/${record.id}`}
          className="w-full rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold py-2.5 px-4 text-sm text-center transition"
        >
          Back
        </Link>
      </div>
    </AppShell>
  );
}
