"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

type Session = {
  configured: boolean;
  member: { id: string; displayName: string; role: string } | null;
  localDemo: boolean;
};
type Allowance = {
  personalLimit: number;
  personalRemaining: number;
  teamLimit: number;
  teamRemaining: number;
  resetsAt: string;
  timezone: string;
};

async function responseData<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Feedback is unavailable. Try again.");
  return data as T;
}

export function FeedbackAccount({ active }: { active: boolean }) {
  const [session, setSession] = useState<Session | null>(null);
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const pending = useRef<AbortController | null>(null);

  const updateAccount = useCallback(async (method = "GET", body?: object) => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(20000)]);
    setBusy(true);
    setError("");
    setAllowance(null);
    try {
      const result = await responseData<Session>(await fetch("/api/feedback/session", {
        method, cache: "no-store", signal,
        ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}),
      }));
      if (controller.signal.aborted) return;
      setSession(result);
      if (method === "POST") setPassword("");
      if (result.member) {
        const limits = await responseData<Allowance>(await fetch("/api/feedback/allowance", { cache: "no-store", signal }));
        if (!controller.signal.aborted) setAllowance(limits);
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error && err.name !== "TimeoutError" && err.name !== "TypeError"
        ? err.message : "Feedback could not be reached. Try again.");
    } finally {
      if (pending.current === controller) setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (active) void updateAccount();
    return () => { pending.current?.abort(); };
  }, [active, updateAccount]);

  function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void updateAccount("POST", { email: email.trim(), password });
  }

  const reset = allowance ? new Intl.DateTimeFormat("en-CA", {
    timeZone: allowance.timezone, weekday: "long", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
  }).format(new Date(allowance.resetsAt)) : "";

  return (
    <section aria-label="Roadmap feedback account" aria-busy={busy} className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-slate-900">Roadmap feedback account</h3>
        <button type="button" onClick={() => void updateAccount()} disabled={busy}
          className="rounded px-2 py-1 font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50">Refresh</button>
      </div>
      {error && <p role="alert" className="mt-2 rounded border border-red-200 bg-red-50 p-2 text-red-800">{error}</p>}
      {busy && <p role="status" className="mt-2 text-slate-600">Checking your feedback account and allowance…</p>}
      {session?.member ? (
        <>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p>Signed in as <strong>{session.member.displayName}</strong></p>
            <button type="button" onClick={() => void updateAccount("DELETE")} disabled={busy}
              className="rounded px-2 py-1 font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50">Sign out of feedback</button>
          </div>
          {allowance ? (
            <div className="mt-3 text-slate-700" aria-live="polite">
              <p><strong>You: {allowance.personalRemaining} of {allowance.personalLimit}</strong> requests left this week</p>
              <p><strong>CAD team: {allowance.teamRemaining} of {allowance.teamLimit}</strong> left this week</p>
              <p className="mt-1 text-xs">Resets {reset} (Toronto time).</p>
              {(allowance.personalRemaining === 0 || allowance.teamRemaining === 0) && (
                <p role="status" className="mt-2 rounded border border-amber-200 bg-amber-50 p-2 text-amber-950">
                  {allowance.personalRemaining === 0 ? "Your weekly recorded-request allowance is used up. " : ""}
                  {allowance.teamRemaining === 0 ? "The CAD team's weekly recorded-request allowance is used up. " : ""}
                  You can send another request after the reset. You can still record and download local previews.
                </p>
              )}
            </div>
          ) : !busy && <p className="mt-2 text-slate-600">Your remaining requests could not be checked. Refresh to try again.</p>}
        </>
      ) : session?.configured ? (
        <>
          <p className="mt-2 text-slate-600">Use your Roadmap email and password to see your weekly allowance. Sign in separately here, even if you are already signed in to Roadmap.</p>
          <form onSubmit={signIn} className="mt-3 space-y-3">
            <label className="block font-medium">Roadmap email
              <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required maxLength={254} disabled={busy}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal disabled:opacity-50" />
            </label>
            <label className="block font-medium">Password
              <input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required disabled={busy}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal disabled:opacity-50" />
            </label>
            <button type="submit" disabled={busy} className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800 disabled:opacity-50">Sign in to feedback</button>
          </form>
          {session.localDemo && <button type="button" onClick={() => void updateAccount("POST", { demo: "member" })} disabled={busy}
            className="mt-3 rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold hover:bg-slate-100 disabled:opacity-50">Use local demo Member</button>}
        </>
      ) : session && <p className="mt-2 text-slate-600">Feedback sign-in has not been connected yet. You can still record and download a local preview.</p>}
      <p className="mt-3 text-xs text-slate-500">Feedback sign-in is separate from the demo Operator/Reviewer role. Local previews, discarded takes and downloads use no requests.</p>
    </section>
  );
}
