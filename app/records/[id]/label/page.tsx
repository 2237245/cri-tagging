"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QRCode from "qrcode";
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
  QR_MAX_PORTABLE_URL_LENGTH,
} from "@/lib/seeds";
import { RecordStatus } from "@/lib/types";

function getDestinationLabelText(status: RecordStatus): string | null {
  switch (status) {
    case "Pending":
      return null;
    case "Stored":
      return "Storage";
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
  const { getRecordById } = useDemoStore();

  const record = getRecordById(params.id);
  const [activeTab, setActiveTab] = useState<"id" | "destination">("id");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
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

  const isPayloadTooLargeForQr =
    portableFullUrl.length > QR_MAX_PORTABLE_URL_LENGTH;

  useEffect(() => {
    if (!portableFullUrl || isPayloadTooLargeForQr) {
      setQrDataUrl(null);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(portableFullUrl, {
      width: 220,
      margin: 1,
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [portableFullUrl, isPayloadTooLargeForQr]);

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
        <section
          aria-label="Identification label"
          className="print-only-card rounded-lg bg-white border-2 border-slate-900 p-5 mb-5"
        >
          <div className="flex items-center justify-between border-b border-slate-300 pb-3 mb-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Project Sleeper · Identification label
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#dc2626] mt-0.5">
                {isBox ? "Box" : "Individual part"}
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-xs font-bold">
              CAD
            </span>
          </div>

          <div className="mb-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Tracking code
            </div>
            <div className="font-display font-bold text-2xl sm:text-3xl text-slate-900 tabular-nums tracking-tight mt-0.5">
              {record.code}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center mb-4">
            <div className="space-y-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Car
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {record.origin.carName} {record.origin.carNumber}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Recorded origin
                </div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {formatOriginLocationOnly(record.origin)}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {isBox ? "Box contents" : "Part"}
                </div>
                {isBox ? (
                  <div className="mt-0.5">
                    <div className="text-sm font-bold text-slate-900">
                      Box · {record.contents.length}{" "}
                      {record.contents.length === 1 ? "content" : "contents"}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 space-y-0.5">
                      {record.contents.slice(0, 4).map((c) => (
                        <div key={c.id}>
                          {c.partNumber ? `${c.partNumber} — ` : ""}
                          {c.description}
                        </div>
                      ))}
                      {record.contents.length > 4 && (
                        <div>+{record.contents.length - 4} more</div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mt-0.5">
                    {record.contents[0]?.partNumber && (
                      <div className="text-xs font-bold text-sky-800 tabular-nums">
                        {record.contents[0].partNumber}
                      </div>
                    )}
                    <div className="text-sm font-bold text-slate-900">
                      {record.contents[0]?.description}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center p-3 rounded border border-slate-200 bg-slate-50">
              {isPayloadTooLargeForQr ? (
                <div className="text-center p-3 text-xs text-slate-700">
                  <p className="font-semibold text-slate-900 mb-1">
                    This label has too much detail for a QR; use the link.
                  </p>
                  <p className="text-slate-500">
                    Use Copy link below to share this portable record.
                  </p>
                </div>
              ) : qrDataUrl ? (
                <>
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${record.code}`}
                    className="w-44 h-44 object-contain bg-white p-1 rounded border border-slate-200"
                  />
                  <span className="text-[11px] text-slate-500 mt-1.5">
                    Scan to open record in demo
                  </span>
                </>
              ) : (
                <div className="w-44 h-44 flex items-center justify-center text-xs text-slate-400">
                  Generating QR...
                </div>
              )}
            </div>
          </div>
        </section>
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

          {destinationRouteText === "Storage" && record.storage && (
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
