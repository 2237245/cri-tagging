"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Train } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import {
  formatDisplayDate,
  formatOriginSummary,
  getTodayISO,
  INTERNAL_WORKSHOP_SUGGESTION,
  RESPONSIBLE_SUGGESTIONS,
  SUPPLIER_SUGGESTIONS,
} from "@/lib/seeds";

function RepairFormContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode"); // "edit" | "complete" | null
  const isEditMode = mode === "edit";
  const isCompleteMode = mode === "complete";

  const {
    getRecordById,
    activeDraft,
    startOrUpdateRoutingDraft,
    commitRepairEdit,
    setFlashMessage,
  } = useDemoStore();

  const record = getRecordById(params.id);
  const routingDraft =
    activeDraft?.kind === "routing" && activeDraft.recordId === params.id
      ? activeDraft
      : null;

  // Determine whether this is internal (P22) or external (P77)
  const isInternal = isEditMode
    ? record?.repair?.environment === "internal" ||
      record?.status === "At CAD Workshop" ||
      record?.status === "P22"
    : isCompleteMode
    ? record?.status === "P22"
    : routingDraft?.destination === "P22";

  const initialFacility = isEditMode
    ? record?.repair?.facilityName ?? (isInternal ? INTERNAL_WORKSHOP_SUGGESTION : "")
    : routingDraft?.repair?.facilityName ??
      (isInternal ? INTERNAL_WORKSHOP_SUGGESTION : "");

  const initialDescription = isEditMode
    ? record?.repair?.description ?? ""
    : routingDraft?.repair?.description ?? "";

  const initialResponsible = isEditMode
    ? record?.repair?.responsiblePerson ?? ""
    : routingDraft?.repair?.responsiblePerson ?? "";

  const initialSentDate = isEditMode
    ? record?.repair?.sentDate ?? getTodayISO()
    : routingDraft?.repair?.sentDate ?? getTodayISO();

  const initialExpectedDate = isEditMode
    ? record?.repair?.expectedReturnDate ?? ""
    : routingDraft?.repair?.expectedReturnDate ?? "";

  const [facilityName, setFacilityName] = useState(initialFacility);
  const [description, setDescription] = useState(initialDescription);
  const [responsiblePerson, setResponsiblePerson] =
    useState(initialResponsible);
  const [sentDate, setSentDate] = useState(initialSentDate);
  const [expectedReturnDate, setExpectedReturnDate] =
    useState(initialExpectedDate);

  const [errors, setErrors] = useState<{
    responsiblePerson?: string;
    sentDate?: string;
    expectedReturnDate?: string;
  }>({});

  useEffect(() => {
    if (isEditMode && record?.repair) {
      setFacilityName(record.repair.facilityName);
      setDescription(record.repair.description);
      setResponsiblePerson(record.repair.responsiblePerson);
      setSentDate(record.repair.sentDate);
      setExpectedReturnDate(record.repair.expectedReturnDate);
    }
  }, [isEditMode, record?.id]);

  useEffect(() => {
    if (isCompleteMode && record && !routingDraft) {
      const dest = record.status === "P22" ? "P22" : "P77";
      startOrUpdateRoutingDraft(record.id, () => ({
        kind: "routing",
        recordId: record.id,
        stage: "repair",
        destination: dest,
        storeFirst: false,
        fromCompleteRepair: true,
      }));
    }
  }, [isCompleteMode, record, routingDraft, startOrUpdateRoutingDraft]);

  if (!record) {
    return (
      <AppShell title="Repair details" backHref="/records">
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

  const validate = () => {
    const nextErrors: {
      responsiblePerson?: string;
      sentDate?: string;
      expectedReturnDate?: string;
    } = {};

    if (!responsiblePerson.trim()) {
      nextErrors.responsiblePerson = "Enter the responsible person.";
    }
    if (!sentDate) {
      nextErrors.sentDate = "Select the sent date.";
    }
    if (!expectedReturnDate) {
      nextErrors.expectedReturnDate = "Select the expected return date.";
    } else if (sentDate && expectedReturnDate < sentDate) {
      nextErrors.expectedReturnDate =
        "Expected return date cannot be before the sent date.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isEditMode) {
      commitRepairEdit(record.id, {
        environment: isInternal ? "internal" : "external",
        facilityName:
          facilityName.trim() || (isInternal ? INTERNAL_WORKSHOP_SUGGESTION : ""),
        description: description.trim(),
        responsiblePerson: responsiblePerson.trim(),
        sentDate,
        expectedReturnDate,
      });
      setFlashMessage("Repair details updated", "success");
      router.push(`/records/${record.id}`);
      return;
    }

    const dest = isInternal ? "P22" : "P77";
    startOrUpdateRoutingDraft(record.id, (prev) => ({
      kind: "routing",
      recordId: record.id,
      ...prev,
      destination: dest,
      storeFirst: false,
      stage: "confirm",
      repair: {
        environment: isInternal ? "internal" : "external",
        facilityName:
          facilityName.trim() || (isInternal ? INTERNAL_WORKSHOP_SUGGESTION : ""),
        description: description.trim(),
        responsiblePerson: responsiblePerson.trim(),
        sentDate,
        expectedReturnDate,
      },
    }));
    router.push(`/records/${record.id}/confirm`);
  };

  const pageTitle = isEditMode
    ? "Edit repair details"
    : isInternal
    ? "Internal repair"
    : "External repair";

  const backHref = isEditMode
    ? `/records/${record.id}/update`
    : isCompleteMode
    ? `/records/${record.id}`
    : `/records/${record.id}/destination`;

  return (
    <AppShell title={pageTitle} backHref={backHref} focusedForm>
      {/* Persistent record & origin context */}
      <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 mb-3">
        <div className="font-display font-bold text-sm text-slate-900 tabular-nums">
          {record.code}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-0.5">
          <Train className="w-3.5 h-3.5 text-sky-700 shrink-0" />
          <span>{formatOriginSummary(record.origin)}</span>
        </div>
      </div>

      {/* Read-only repair location consequence */}
      <div className="rounded-lg bg-slate-100 border border-slate-200 px-3.5 py-2.5 mb-4 flex items-center justify-between gap-2 text-xs">
        <div>
          <span className="font-semibold text-slate-700">
            Repair location:{" "}
          </span>
          <span className="font-bold text-slate-900">
            {isInternal
              ? "Repaired or cleaned at CAD"
              : "Repaired or cleaned outside of CAD"}
          </span>
        </div>
        {!isEditMode && (
          <Link
            href={`/records/${record.id}/destination`}
            className="font-bold uppercase tracking-wider text-[#dc2626] hover:underline shrink-0"
          >
            Change destination
          </Link>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-lg bg-white border border-slate-200 p-4 space-y-4"
      >
        {/* Supplier name or CAD workshop */}
        <div>
          <label
            htmlFor="facility-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
          >
            {isInternal ? "CAD workshop" : "Supplier name"}{" "}
            <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            id="facility-input"
            type="text"
            value={facilityName}
            onChange={(e) => setFacilityName(e.target.value)}
            placeholder={
              isInternal ? "P22" : "Select or type supplier name..."
            }
            className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
          />
          <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
            {(isInternal
              ? [INTERNAL_WORKSHOP_SUGGESTION]
              : SUPPLIER_SUGGESTIONS
            ).map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => setFacilityName(sug)}
                className={`px-2.5 py-1 rounded text-xs font-semibold border transition ${
                  facilityName === sug
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* Repair description */}
        <div>
          <label
            htmlFor="repair-description-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
          >
            Repair description{" "}
            <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <textarea
            id="repair-description-input"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the repair or cleaning work..."
            className="w-full p-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
          />
        </div>

        {/* Responsible person */}
        <div>
          <label
            htmlFor="responsible-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-800 mb-1"
          >
            Responsible person <span className="text-[#dc2626]">*</span>
          </label>
          <input
            id="responsible-input"
            type="text"
            value={responsiblePerson}
            onChange={(e) => {
              setResponsiblePerson(e.target.value);
              setErrors((prev) => ({ ...prev, responsiblePerson: undefined }));
            }}
            placeholder="Select or type responsible person..."
            className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
          />
          <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
            {RESPONSIBLE_SUGGESTIONS.map((person) => (
              <button
                key={person}
                type="button"
                onClick={() => {
                  setResponsiblePerson(person);
                  setErrors((prev) => ({
                    ...prev,
                    responsiblePerson: undefined,
                  }));
                }}
                className={`px-2.5 py-1 rounded text-xs font-semibold border transition ${
                  responsiblePerson === person
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                }`}
              >
                {person}
              </button>
            ))}
          </div>
          {errors.responsiblePerson && (
            <p className="text-xs font-semibold text-red-600 mt-1">
              {errors.responsiblePerson}
            </p>
          )}
        </div>

        {/* Sent date and Expected return date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="sent-date-input"
                className="text-xs font-semibold uppercase tracking-wider text-slate-800"
              >
                Sent date <span className="text-[#dc2626]">*</span>
              </label>
              <span className="text-[11px] font-medium text-slate-500">
                {sentDate ? formatDisplayDate(sentDate) : ""}
              </span>
            </div>
            <input
              id="sent-date-input"
              type="date"
              value={sentDate}
              onChange={(e) => {
                setSentDate(e.target.value);
                setErrors((prev) => ({
                  ...prev,
                  sentDate: undefined,
                  expectedReturnDate: undefined,
                }));
              }}
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
            />
            {errors.sentDate && (
              <p className="text-xs font-semibold text-red-600 mt-1">
                {errors.sentDate}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="expected-return-date-input"
                className="text-xs font-semibold uppercase tracking-wider text-slate-800"
              >
                Expected return date <span className="text-[#dc2626]">*</span>
              </label>
              <span className="text-[11px] font-medium text-slate-500">
                {expectedReturnDate
                  ? formatDisplayDate(expectedReturnDate)
                  : ""}
              </span>
            </div>
            <input
              id="expected-return-date-input"
              type="date"
              value={expectedReturnDate}
              onChange={(e) => {
                setExpectedReturnDate(e.target.value);
                setErrors((prev) => ({
                  ...prev,
                  expectedReturnDate: undefined,
                }));
              }}
              className="w-full h-10 px-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
            />
            {errors.expectedReturnDate && (
              <p
                role="alert"
                className="text-xs font-semibold text-red-600 mt-1"
              >
                {errors.expectedReturnDate}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
        >
          {isEditMode ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Save repair details</span>
            </>
          ) : (
            <>
              <span>Review repair</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </AppShell>
  );
}

export default function RepairDetailsPage() {
  return (
    <Suspense
      fallback={
        <AppShell title="Repair details">
          <div className="text-sm text-slate-500 py-8 text-center">
            Loading repair form...
          </div>
        </AppShell>
      }
    >
      <RepairFormContent />
    </Suspense>
  );
}
