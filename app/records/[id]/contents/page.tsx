"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";

export default function BoxContentsPage() {
  const { id } = useParams<{ id: string }>();
  const { getRecordById } = useDemoStore();
  const record = getRecordById(id);

  return <AppShell title="Box contents sheet" backHref={`/records/${id}/label`} focusedForm>
    {record ? <>
      <div className="no-print mb-4 flex flex-wrap items-center gap-4">
        <button onClick={() => window.print()} className="rounded bg-red-600 hover:bg-red-700 px-5 py-3 text-sm font-semibold text-white">Print box contents</button>
        <Link href={`/records/${id}/label`} className="text-sm font-semibold text-slate-700">Back to box label</Link>
      </div>
      <section className="print-only-card rounded-lg border border-slate-300 bg-white p-5">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Project Sleeper</p>
        <h2 className="mb-5 text-xl font-bold">Parts inside this box ({record.code})</h2>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100"><tr><th className="border-b border-slate-300 p-3">Part number</th><th className="border-b border-slate-300 p-3">Part description</th></tr></thead>
          <tbody>{record.contents.map((part) => <tr key={part.id}><td className="border-b border-slate-200 p-3 align-top font-semibold text-sky-900">{part.partNumber || "Not specified"}</td><td className="border-b border-slate-200 p-3 align-top">{part.description}</td></tr>)}</tbody>
        </table>
      </section>
    </> : <p className="text-sm text-slate-600">Box not found.</p>}
  </AppShell>;
}
