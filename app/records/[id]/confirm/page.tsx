"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Train, Warehouse, Wrench } from "lucide-react";
import { AppShell, StatusBadge } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import {
  formatDisplayDate,
  formatOriginLocationOnly,
  formatStorageAddress,
  statusDisplayLabel,
} from "@/lib/seeds";
import { rackIsFull } from "@/lib/workflow";
import { RecordStatus } from "@/lib/types";

export default function RoutingConfirmPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    records,
    getRecordById,
    activeDraft,
    commitRoutingDraft,
    setFlashMessage,
  } = useDemoStore();
  const [error, setError] = useState("");
  const submittingRef = useRef(false);

  const record = getRecordById(params.id);
  const draft =
    activeDraft?.kind === "routing" && activeDraft.recordId === params.id
      ? activeDraft
      : null;

  if (!record || !draft || !draft.destination) {
    return (
      <AppShell title="Review routing" backHref={`/records/${params.id}`}>
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center">
          <p className="text-sm text-slate-600 mb-4">
            Choose a destination before reviewing routing.
          </p>
          <Link
            href={`/records/${params.id}/destination`}
            className="px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
          >
            Choose destination
          </Link>
        </div>
      </AppShell>
    );
  }

  const isGoingToStorage =
    draft.destination === "Storage" || Boolean(draft.storeFirst);
  const isDirectRepair =
    !isGoingToStorage &&
    (draft.destination === "P22" || draft.destination === "P77");

  let proposedStatus: RecordStatus = "Stored";
  let saveButtonLabel = "Save destination";
  let pageTitle = "Review destination";

  if (isGoingToStorage) {
    proposedStatus = draft.destination === "P22" ? "P22-Storage" : "Stored";
    saveButtonLabel = "Save storage";
    pageTitle = "Review storage";
  } else if (draft.destination === "P22") {
    proposedStatus = "At CAD Workshop";
    saveButtonLabel = "Save repair";
    pageTitle = "Review repair";
  } else if (draft.destination === "P77") {
    proposedStatus = "At Supplier";
    saveButtonLabel = "Save repair";
    pageTitle = "Review repair";
  } else if (
    draft.destination === "Salvage" ||
    draft.destination === "Trash"
  ) {
    proposedStatus = draft.destination;
    saveButtonLabel = "Save destination";
    pageTitle = "Review destination";
  }

  const contentsToShow =
    record.status === "Pending" && draft.correctedContents
      ? draft.correctedContents
      : record.contents;

  const handleSave = () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    if (isGoingToStorage && draft.storage && rackIsFull(records, draft.storage, record.id)) {
      setError(`${draft.storage.rack} is full. Go back and choose another storage location.`);
      submittingRef.current = false;
      return;
    }
    const wasPending = record.status === "Pending";
    const updated = commitRoutingDraft();
    if (updated) {
      setFlashMessage(
        `${
          record.type === "box" ? "Box" : "Record"
        } saved · ${statusDisplayLabel(updated.status)}`,
        "success"
      );
      router.push(
        `/records/${updated.id}${wasPending ? "?routed=1" : ""}`
      );
    } else {
      setError("Could not save this routing. Check the destination and storage details.");
      submittingRef.current = false;
    }
  };

  const backHref = isGoingToStorage
    ? `/records/${record.id}/storage`
    : isDirectRepair
    ? `/records/${record.id}/repair`
    : `/records/${record.id}/destination`;

  return (
    <AppShell title={pageTitle} backHref={backHref} focusedForm>
      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3 mb-3">{error}</p>}
      {(draft.validationNote || draft.validationPhoto) && <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <h2 className="text-sm font-bold mb-2">Validation evidence</h2>
        {draft.validationNote && <p className="text-sm whitespace-pre-wrap break-words">{draft.validationNote}</p>}
        {draft.validationPhoto && <img src={draft.validationPhoto} alt="Validation evidence" className="max-h-40 rounded mt-2" />}
      </section>}
      {/* Store-first explicit explanation (Spec C7) */}
      {draft.storeFirst && (
        <div className="mb-3 rounded-lg bg-amber-50 border border-amber-300 px-3.5 py-2.5 text-xs font-semibold text-amber-950">
          {draft.destination === "P22" ? "This saves P22-Storage: headed for P22 and held at the storage address below." : `This saves the record as Stored. Later routing to ${draft.destination} starts from the record’s Update action.`}
        </div>
      )}

      {/* Record & proposed status */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Record being updated
            </div>
            <div className="font-display font-bold text-xl text-slate-900 tabular-nums mt-0.5">
              {record.code}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Status after saving
            </div>
            <StatusBadge status={proposedStatus} />
          </div>
        </div>
      </section>

      {/* Origin in car (distinct from Storage location) */}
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

      {/* Destination & Storage / Repair details */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {isGoingToStorage ? (
              <>
                <Warehouse className="w-3.5 h-3.5 text-sky-700" />
                <span>Storage location</span>
              </>
            ) : (
              <>
                <Wrench className="w-3.5 h-3.5 text-amber-700" />
                <span>Selected route: {draft.destination}</span>
              </>
            )}
          </div>
          <Link
            href={`/records/${record.id}/destination`}
            className="text-xs font-bold uppercase tracking-wider text-[#dc2626] hover:underline"
          >
            Change destination
          </Link>
        </div>

        {isGoingToStorage && draft.storage && (
          <div className="space-y-2">
            <div className="text-sm font-bold text-slate-900">
              {formatStorageAddress(draft.storage)}
            </div>
            <div>
              <Link
                href={`/records/${record.id}/storage`}
                className="text-xs font-semibold text-sky-700 hover:underline"
              >
                Edit storage location
              </Link>
            </div>
          </div>
        )}

        {isDirectRepair && draft.repair && (
          <div className="space-y-2 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <div className="text-xs text-slate-500">
                  {draft.destination === "P22" ? "CAD workshop" : "Supplier"}
                </div>
                <div className="font-bold text-slate-900">
                  {draft.repair.facilityName || "Not specified"}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Responsible person</div>
                <div className="font-bold text-slate-900">
                  {draft.repair.responsiblePerson}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Sent date</div>
                <div className="font-semibold text-slate-900">
                  {formatDisplayDate(draft.repair.sentDate)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">
                  Expected return date
                </div>
                <div className="font-semibold text-slate-900">
                  {formatDisplayDate(draft.repair.expectedReturnDate)}
                </div>
              </div>
              {draft.repair.description && (
                <div className="sm:col-span-2">
                  <div className="text-xs text-slate-500">
                    Repair description
                  </div>
                  <div className="text-slate-800">
                    {draft.repair.description}
                  </div>
                </div>
              )}
            </div>
            <div className="pt-1">
              <Link
                href={`/records/${record.id}/repair`}
                className="text-xs font-semibold text-sky-700 hover:underline"
              >
                Edit repair details
              </Link>
            </div>
          </div>
        )}

        {!isGoingToStorage && !isDirectRepair && (
          <div className="text-sm text-slate-800">
            Direct disposition to{" "}
            <span className="font-bold">{draft.destination}</span>.
          </div>
        )}
      </section>

      {/* Part / contents summary */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
          {record.type === "box"
            ? `Contents (${contentsToShow.length})`
            : "Part"}
        </div>
        <div className="space-y-1.5">
          {contentsToShow.map((c) => (
            <div key={c.id} className="text-xs text-slate-800">
              <span className="font-bold text-slate-900 tabular-nums">
                {c.partNumber || "Manual entry"}
              </span>{" "}
              — {c.description}
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={handleSave}
        className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>{saveButtonLabel}</span>
      </button>
    </AppShell>
  );
}
