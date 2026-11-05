"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardCheck, Tag } from "lucide-react";
import { useDemoStore } from "@/lib/store";
import { AppShell } from "./AppShell";

export function RoleGate({ children }: { children: React.ReactNode }) {
  const { hydrated, role, signIn, getRecordById } = useDemoStore();
  const pathname = usePathname();
  const params = useSearchParams();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!hydrated || !mounted) return <div className="p-8 text-center text-slate-500">Loading demo…</div>;
  if (!role) return (
    <main className="min-h-screen flex items-center justify-center p-5 bg-slate-50">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <span className="bg-red-600 text-white font-bold rounded p-3">CAD</span>
          <div><p className="font-bold text-sm">CAD RAILWAY INDUSTRIES</p><p className="text-xs text-slate-500">Project Sleeper · Tagging demo</p></div>
        </div>
        <h1 className="text-2xl font-bold">Choose your role</h1>
        <p className="text-sm text-slate-600 mt-2 mb-6">Try the workflow as an Operator or Reviewer.</p>
        <div className="space-y-3">
          <button onClick={() => signIn("Operator")} className="w-full rounded-lg bg-red-600 hover:bg-red-700 p-4 text-left text-white flex gap-3 items-center">
            <Tag className="w-6 h-6 shrink-0" /><span><strong className="block">Operator</strong><span className="text-sm text-red-50">Create tags and find parts.</span></span>
          </button>
          <button onClick={() => signIn("Reviewer")} className="w-full rounded-lg border border-slate-300 hover:bg-slate-50 p-4 text-left flex gap-3 items-center">
            <ClipboardCheck className="w-6 h-6 text-sky-700 shrink-0" /><span><strong className="block">Reviewer</strong><span className="text-sm text-slate-600">Check identification and route parts.</span></span>
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-6">Demo roles only. Your choice is remembered on this device.</p>
      </section>
    </main>
  );

  const [, section, id, action] = pathname.split("/");
  const isPending = section === "records" && getRecordById(id)?.status === "Pending";
  const blocked = role === "Operator" && (
    pathname === "/parts/new" ||
    (pathname === "/records" && (params.get("queue") === "pending" || params.get("status") === "Pending")) ||
    (section === "records" && action === "check") ||
    (isPending && ["destination", "storage", "repair", "confirm", "update", "reinstall"].includes(action))
  );
  if (blocked) return (
    <AppShell title="Reviewer access" backHref="/">
      <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
        <p className="text-sm text-slate-700">{pathname === "/parts/new"
          ? "Only a Reviewer can create CAD part numbers. Log out and choose Reviewer to try this step."
          : "Only a Reviewer can check identification and route Pending records. Log out and choose Reviewer to try this step."}</p>
        <Link href="/records" className="text-sm font-semibold text-red-600">Back to records</Link>
      </div>
    </AppShell>
  );
  return children;
}
