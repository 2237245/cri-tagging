"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ChevronDown, ChevronUp, Train } from "lucide-react";
import { AppShell, StatusBadge } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { formatOriginLocationOnly } from "@/lib/seeds";

export default function AddReviewPage() {
  const router = useRouter();
  const {
    activeDraft,
    commitNewEntryDraft,
    setFlashMessage,
    discardActiveDraft,
  } = useDemoStore();

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const submittingRef = useRef(false);

  const draft = activeDraft?.kind === "new-entry" ? activeDraft : null;

  if (!draft || !draft.origin.carName || !draft.origin.carNumber || !draft.origin.mainLocation || draft.contents.length === 0) {
    return (
      <AppShell
        title="Review tag"
        stepIndicator="3 of 3 · Review"
        stepProgress={3}
        backHref="/add/parts"
        focusedForm
      >
        <div className="rounded-lg bg-white border border-slate-200 p-6 text-center">
          <p className="text-sm text-slate-600 mb-4">
            Complete the origin and part selection before creating a tag.
          </p>
          <Link
            href="/add/origin"
            className="inline-flex px-4 py-2 rounded bg-[#dc2626] text-white text-xs font-semibold"
          >
            Go to Origin step
          </Link>
        </div>
      </AppShell>
    );
  }

  const isBox = draft.recordType === "box";

  const handleCreate = () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    const created = commitNewEntryDraft();
    if (created) {
      setFlashMessage(
        isBox
          ? "Box created · Pending validation"
          : "Part created · Pending validation",
        "success"
      );
      router.push(`/records/${created.id}?created=1`);
    } else {
      submittingRef.current = false;
    }
  };

  return (
    <AppShell
      title={isBox ? "Review box" : "Review part"}
      stepIndicator="3 of 3 · Review"
      stepProgress={3}
      backHref="/add/parts"
      focusedForm
      rightAction={
        <button
          type="button"
          onClick={() => {
            discardActiveDraft();
            router.push("/");
          }}
          className="text-xs font-semibold text-[#dc2626] hover:underline px-1.5 py-1"
        >
          Discard
        </button>
      }
    >
      {/* Tracking code & proposed status */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Tracking code
            </div>
            <div className="text-sm font-bold text-slate-800 mt-0.5">
              Tracking code: assigned when saved
            </div>
          </div>
          <StatusBadge status="Pending" />
        </div>
      </section>

      {/* Origin card */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-3">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <Train className="w-3.5 h-3.5 text-sky-700" />
            <span>Origin in car</span>
          </div>
          <Link
            href="/add/origin"
            className="text-xs font-bold uppercase tracking-wider text-[#dc2626] hover:underline"
          >
            Edit origin
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-slate-500">Car</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {draft.origin.carName} {draft.origin.carNumber}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Location in car</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">
              {formatOriginLocationOnly(draft.origin)}
            </div>
          </div>
        </div>
      </section>

      {/* Selected part / contents */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {isBox
              ? `Box contents (${draft.contents.length})`
              : "Selected part"}
          </span>
          <Link
            href="/add/parts"
            className="text-xs font-bold uppercase tracking-wider text-[#dc2626] hover:underline"
          >
            {isBox ? "Edit contents" : "Change part"}
          </Link>
        </div>

        <div className="flex flex-col gap-2.5">
          {draft.contents.map((item) => {
            const hasExtra =
              Boolean(item.fullDescription) &&
              item.fullDescription !== item.description;
            const isExpanded = Boolean(expanded[item.id]);

            return (
              <div
                key={item.id}
                className="rounded border border-slate-200 bg-slate-50 p-3"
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
                  {hasExtra && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline shrink-0"
                    >
                      <span>{isExpanded ? "Compact" : "Expand"}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <button
        type="button"
        onClick={handleCreate}
        className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>{isBox ? "Create box tag" : "Create tag"}</span>
      </button>
    </AppShell>
  );
}
