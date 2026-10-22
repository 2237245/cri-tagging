"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { TrackingRecord } from "@/lib/types";
import { encodeRecordSnapshot, formatOriginLocationOnly, QR_MAX_PORTABLE_URL_LENGTH } from "@/lib/seeds";

export function IdentificationLabel({ record, onReady }: { record: TrackingRecord; onReady?: (id: string) => void }) {
  const [qr, setQr] = useState("");
  const [localOnly, setLocalOnly] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const portable = `${window.location.origin}/open?s=${encodeRecordSnapshot(record)}`;
    const local = portable.length > QR_MAX_PORTABLE_URL_LENGTH;
    setLocalOnly(local);
    QRCode.toDataURL(local ? `${window.location.origin}/records/${record.id}` : portable, { width: 240, margin: 2, errorCorrectionLevel: "M" })
      .then((url) => { if (!cancelled) { setQr(url); onReady?.(record.id); } })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [record, onReady]);

  return <section aria-label={`Identification label ${record.code}`} className="print-only-card rounded-lg bg-white border-2 border-slate-900 p-5 mb-5">
    <div className="flex justify-between gap-3 border-b border-slate-300 pb-3 mb-4">
      <div><p className="text-xs uppercase tracking-wide text-slate-500 font-bold">Project Sleeper · Identification label</p><p className="text-xs text-red-600 font-bold mt-1">{record.type === "box" ? "Box" : "Individual part"}</p></div>
      <span className="rounded bg-slate-900 text-white px-2 py-1 text-xs font-bold self-start">CAD</span>
    </div>
    <p className="text-xs text-slate-500">Tracking code</p>
    <h2 className="font-bold text-xl sm:text-2xl break-words mb-4">{record.code}</h2>
    <div className="flex flex-wrap items-start gap-4 mb-4">
      <div className="flex-1 min-w-40 space-y-3">
        <div><p className="text-xs text-slate-500">Car</p><p className="text-sm font-bold">{record.origin.carName} {record.origin.carNumber}</p></div>
        <div><p className="text-xs text-slate-500">Recorded origin</p><p className="text-sm font-bold">{formatOriginLocationOnly(record.origin)}</p></div>
      </div>
      <div className="w-40 shrink-0 text-center">
        {qr ? <img src={qr} alt={`QR code for ${record.code}`} className="w-40 h-40" /> : <p className="text-xs py-8" role={error ? "alert" : "status"}>{error ? "Could not generate QR. Reload this page to retry." : "Generating QR…"}</p>}
        <p className="text-[10px] text-slate-600">{localOnly ? "Scan on this device to open this large box." : "Scan to open record in demo"}</p>
      </div>
    </div>
    <p className="text-xs uppercase tracking-wide text-slate-500 font-bold mb-2">{record.type === "box" ? `Box contents (${record.contents.length})` : "Part"}</p>
    <div className="space-y-2">{record.contents.map((entry) => <div key={entry.id} className="label-content border-t border-slate-200 pt-2"><p className="text-xs font-bold text-sky-800">{entry.partNumber || "Manual entry"}</p><p className="text-sm">{entry.description}</p></div>)}</div>
  </section>;
}
