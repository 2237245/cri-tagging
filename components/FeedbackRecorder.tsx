"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Download, MessageSquare, Mic, Monitor, Send, Square, Video, X } from "lucide-react";
import { useDemoStore } from "@/lib/store";
import { FeedbackAllowance } from "@/components/FeedbackAllowance";
import { feedbackRequest, uploadFeedback, type SharedAllowance, type SubmissionReceipt, type SubmissionStatus, type UploadReservation } from "@/lib/feedback-intake";
import {
  captureError, MAX_RECORDING_BYTES, MAX_RECORDING_SECONDS,
  recordingMimeType, recordingTime, START_COUNTDOWN_SECONDS,
} from "@/lib/feedback-recording";

type Phase = "idle" | "requesting" | "countdown" | "recording" | "stopping" | "preview";
type Clip = { url: string; filename: string; bytes: number; seconds: number; blob: Blob };

// Mounted in the root layout so page navigation never owns the media streams.
export function FeedbackRecorder() {
  const { role } = useDemoStore();
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [open, setOpen] = useState(false);
  const [countdown, setCountdown] = useState(START_COUNTDOWN_SECONDS);
  const [remaining, setRemaining] = useState(MAX_RECORDING_SECONDS);
  const [clip, setClip] = useState<Clip | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [allowance, setAllowance] = useState<SharedAllowance | null>(null);
  const [allowanceError, setAllowanceError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendProgress, setSendProgress] = useState(0);
  const [sendError, setSendError] = useState("");
  const [submission, setSubmission] = useState<SubmissionStatus | null>(null);
  const receipt = useRef<SubmissionReceipt | null>(null);
  const allowanceFetch = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const pointer = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<Phase>("idle");
  const attempt = useRef(0);
  const mounted = useRef(false);
  const streams = useRef<MediaStream[]>([]);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const bytes = useRef(0);
  const started = useRef(0);
  const clipUrl = useRef<string | null>(null);
  const timers = useRef<number[]>([]);

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  const clearTimers = useCallback(() => {
    for (const timer of timers.current) {
      window.clearInterval(timer);
      window.clearTimeout(timer);
    }
    timers.current = [];
  }, []);

  const stopStreams = useCallback(() => {
    for (const stream of streams.current) for (const track of stream.getTracks()) track.stop();
    streams.current = [];
  }, []);

  const clearClip = useCallback(() => {
    if (clipUrl.current) URL.revokeObjectURL(clipUrl.current);
    clipUrl.current = null;
    setClip(null);
    receipt.current = null;
    setSubmission(null);
    setSendError("");
  }, []);

  const refreshAllowance = useCallback(async () => {
    const current = ++allowanceFetch.current;
    try {
      const result = await feedbackRequest<SharedAllowance>("allowance");
      if (current === allowanceFetch.current) { setAllowance(result); setAllowanceError(""); }
    } catch {
      if (current === allowanceFetch.current) setAllowanceError("The shared allowance could not be checked. Refresh to try again.");
    }
  }, []);

  async function refreshFeedback() {
    void refreshAllowance();
    if (!receipt.current || !submission?.requestId) return;
    try { setSubmission(await feedbackRequest<SubmissionStatus>("status", "POST", receipt.current)); }
    catch { setSendError("Your recording is saved. Its latest analysis status could not be checked; try Refresh again."); }
  }

  useEffect(() => {
    if (open && role) void refreshAllowance();
  }, [open, role, refreshAllowance]);

  useEffect(() => {
    const identity = receipt.current;
    if (!identity || !submission?.requestId || !submission.analysisConfigured || ["complete", "failed"].includes(submission.analysisState)) return;
    let cancelled = false;
    const deadline = Date.now() + 240000;
    const timer = window.setInterval(async () => {
      if (Date.now() > deadline) { window.clearInterval(timer); return; }
      try {
        const result = await feedbackRequest<SubmissionStatus>("status", "POST", identity);
        if (!cancelled) setSubmission(result);
      } catch { /* The saved Roadmap request and recording remain available. */ }
    }, 5000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [submission?.requestId, submission?.analysisConfigured, submission?.analysisState]);

  async function sendRecording() {
    if (!clip || sending || submission?.requestId) return;
    setSending(true);
    setSendError("");
    setSendProgress(0);
    try {
      if (!receipt.current) receipt.current = {
        id: crypto.randomUUID(), receiptToken: Array.from(crypto.getRandomValues(new Uint8Array(32)), (value) => value.toString(16).padStart(2, "0")).join(""),
      };
      const identity = receipt.current;
      const reserved = await feedbackRequest<UploadReservation>("submissions", "POST", {
        ...identity, bytes: clip.bytes, mimeType: clip.blob.type.split(";")[0],
      });
      if (reserved.requestId) setSubmission(reserved);
      else {
        await uploadFeedback(clip.blob, identity, reserved, setSendProgress);
        setSendProgress(100);
        const result = await feedbackRequest<SubmissionStatus>("submissions", "PATCH", identity);
        setSubmission(result);
      }
      await refreshAllowance();
    } catch (err) {
      setSendError(err instanceof Error && !["TimeoutError", "TypeError", "SyntaxError"].includes(err.name)
        ? err.message : "Sending could not finish. Your recording is still on this device; try again.");
      void refreshAllowance();
    } finally { setSending(false); }
  }

  const cancelSetup = useCallback(() => {
    attempt.current += 1;
    clearTimers();
    stopStreams();
    recorder.current = null;
    chunks.current = [];
    setPhase("idle");
    setError("");
  }, [clearTimers, setPhase, stopStreams]);

  const finish = useCallback((message = "") => {
    if (phaseRef.current !== "recording") return;
    clearTimers();
    setNotice(message);
    setPhase("stopping");
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
    stopStreams();
  }, [clearTimers, setPhase, stopStreams]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      attempt.current += 1;
      clearTimers();
      const active = recorder.current;
      if (active) {
        active.ondataavailable = null;
        active.onstop = null;
        active.onerror = null;
        if (active.state !== "inactive") active.stop();
      }
      stopStreams();
      if (clipUrl.current) URL.revokeObjectURL(clipUrl.current);
    };
  }, [clearTimers, stopStreams]);

  useEffect(() => {
    if (!role) {
      if (phaseRef.current === "recording") finish("Recording stopped because you logged out.");
      else if (["requesting", "countdown"].includes(phaseRef.current)) cancelSetup();
      setOpen(false);
    }
  }, [role, finish, cancelSetup]);

  useEffect(() => {
    if (!dialog.current) return;
    if (open && role && !dialog.current.open) dialog.current.showModal();
    else if ((!open || !role) && dialog.current.open) dialog.current.close();
  }, [open, role]);

  useEffect(() => {
    if (!["requesting", "countdown", "recording", "stopping"].includes(phase) && (!clip || submission?.requestId) && !sending) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase, clip, submission?.requestId, sending]);

  useEffect(() => {
    if (phase !== "recording") return;
    const move = (event: PointerEvent) => {
      if (!pointer.current) return;
      pointer.current.style.left = `${event.clientX}px`;
      pointer.current.style.top = `${event.clientY}px`;
      pointer.current.style.opacity = "1";
    };
    const click = () => {
      pointer.current?.animate([
        { boxShadow: "0 0 0 0 rgba(220,38,38,.6)" },
        { boxShadow: "0 0 0 20px rgba(220,38,38,0)" },
      ], { duration: 450 });
    };
    const leave = () => { if (pointer.current) pointer.current.style.opacity = "0"; };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerdown", click);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", click);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [phase]);

  async function start() {
    if (!["idle", "preview"].includes(phaseRef.current)) return;
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === "undefined") {
      setError("Screen recording needs desktop Chrome or Edge on HTTPS or localhost.");
      return;
    }
    clearClip();
    setError("");
    setNotice("");
    setPhase("requesting");
    const current = ++attempt.current;
    const valid = () => mounted.current && attempt.current === current;

    try {
      // Call from the click handler: screen sharing requires user activation.
      const display = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: "window", frameRate: { ideal: 15, max: 20 }, width: { ideal: 1920, max: 1920 }, height: { ideal: 1080, max: 1080 } },
        audio: false,
      });
      if (!valid()) { display.getTracks().forEach((track) => track.stop()); return; }
      streams.current = [display];
      const microphone = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }, video: false,
      });
      if (!valid()) { microphone.getTracks().forEach((track) => track.stop()); return; }
      streams.current.push(microphone);
      const videoTrack = display.getVideoTracks()[0];
      const audioTrack = microphone.getAudioTracks()[0];
      if (!videoTrack || !audioTrack || videoTrack.readyState !== "live" || audioTrack.readyState !== "live") {
        throw new Error("Capture ended before recording.");
      }
      const combined = new MediaStream([videoTrack, audioTrack]);
      const mimeType = recordingMimeType();
      const media = new MediaRecorder(combined, {
        ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 1_500_000, audioBitsPerSecond: 64_000,
      });
      recorder.current = media;
      chunks.current = [];
      bytes.current = 0;

      const captureEnded = () => {
        if (!valid()) return;
        if (phaseRef.current === "recording") finish("Screen or microphone sharing ended. Your recording is ready to review.");
        else if (phaseRef.current === "countdown") {
          clearTimers();
          stopStreams();
          setPhase("idle");
          setError("Sharing ended before recording started. Try again.");
        }
      };
      videoTrack.addEventListener("ended", captureEnded, { once: true });
      audioTrack.addEventListener("ended", captureEnded, { once: true });
      media.ondataavailable = (event) => {
        if (!valid() || !event.data.size) return;
        chunks.current.push(event.data);
        bytes.current += event.data.size;
        if (bytes.current >= MAX_RECORDING_BYTES - 256 * 1024) finish("Recording stopped at the file-size limit.");
      };
      media.onerror = () => {
        if (!valid()) return;
        clearTimers();
        stopStreams();
        setError("Recording was interrupted. Check the preview before keeping it.");
        if (media.state !== "inactive") media.stop();
        else { setPhase("idle"); setOpen(true); }
      };
      media.onstop = () => {
        if (!valid()) return;
        clearTimers();
        stopStreams();
        const blob = new Blob(chunks.current, { type: media.mimeType || "video/webm" });
        chunks.current = [];
        recorder.current = null;
        if (!blob.size) {
          setPhase("idle");
          setError("The recording was empty. Try again and wait for the recording timer to begin.");
          setOpen(true);
          return;
        }
        const url = URL.createObjectURL(blob);
        clipUrl.current = url;
        const now = new Date();
        const stamp = now.toISOString().replaceAll(/[-:]/g, "").replace(/\.\d+Z$/, "").toLowerCase();
        setClip({
          url, blob, bytes: blob.size, seconds: Math.min(MAX_RECORDING_SECONDS, (performance.now() - started.current) / 1000),
          filename: `${stamp.slice(0, 8)}-tagging-feedback-${stamp.slice(9)}.${blob.type.includes("mp4") ? "mp4" : "webm"}`,
        });
        setPhase("preview");
        setOpen(true);
      };

      setCountdown(START_COUNTDOWN_SECONDS);
      setPhase("countdown");
      let count = START_COUNTDOWN_SECONDS;
      const countdownTimer = window.setInterval(() => {
        if (!valid()) return;
        count -= 1;
        setCountdown(count);
        if (count > 0) return;
        clearTimers();
        try {
          if (videoTrack.readyState !== "live" || audioTrack.readyState !== "live") throw new Error("Capture ended.");
          media.start(1000);
          started.current = performance.now();
          setRemaining(MAX_RECORDING_SECONDS);
          setPhase("recording");
          setOpen(false);
          timers.current.push(window.setInterval(() => {
            const seconds = Math.max(0, Math.ceil(MAX_RECORDING_SECONDS - (performance.now() - started.current) / 1000));
            setRemaining(seconds);
            if (seconds === 0) finish("Two-minute limit reached. Your recording is ready to review.");
          }, 200));
          timers.current.push(window.setTimeout(() => {
            setRemaining(0);
            finish("Two-minute limit reached. Your recording is ready to review.");
          }, MAX_RECORDING_SECONDS * 1000));
        } catch (err) {
          stopStreams();
          setPhase("idle");
          setError(captureError(err));
        }
      }, 1000);
      timers.current.push(countdownTimer);
    } catch (err) {
      if (!valid()) return;
      clearTimers();
      stopStreams();
      setPhase("idle");
      setError(captureError(err));
    }
  }

  const busy = ["requesting", "countdown", "stopping"].includes(phase);
  const closePanel = () => {
    if (phase === "requesting" || phase === "countdown") cancelSetup();
    setOpen(false);
  };

  return (
    <>
      {role && phase !== "recording" && phase !== "stopping" && (
        <button type="button" onClick={() => setOpen(true)}
          className="no-print fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg hover:bg-slate-50 md:bottom-6">
          <MessageSquare size={18} />{clip ? "Review recording" : "Give feedback"}
        </button>
      )}

      {(phase === "recording" || phase === "stopping") && (
        <div className="no-print fixed bottom-20 right-4 z-50 flex items-center gap-3 rounded-xl border border-red-300 bg-white p-3 shadow-xl md:bottom-6" aria-label="Feedback recording controls">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" />
          <div><p className="text-xs font-semibold text-slate-700">{phase === "stopping" ? "Preparing preview" : "Recording screen + voice"}</p>
            <p role="timer" aria-label="Recording time remaining" className={`tabular-nums text-xl font-bold ${remaining <= 15 ? "text-red-700" : "text-slate-900"}`}>{recordingTime(remaining)}</p></div>
          <button type="button" disabled={phase === "stopping"} onClick={() => finish()} className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"><Square size={15} fill="currentColor" />Stop</button>
        </div>
      )}

      {phase === "recording" && <div ref={pointer} aria-hidden="true" className="no-print pointer-events-none fixed z-[80] h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-red-600 bg-red-100/40 opacity-0" />}

      <dialog ref={dialog} aria-labelledby="feedback-title" onCancel={(event) => { event.preventDefault(); closePanel(); }}
        className="no-print fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/45">
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="feedback-title" className="flex items-center gap-2 text-xl font-bold"><Video size={22} />{clip ? "Review your recording" : "Show us your feedback"}</h2>
            <button type="button" aria-label="Close feedback" onClick={closePanel} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
          </div>

          {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          {notice && <p role="status" className="mb-4 rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">{notice}</p>}

          <div hidden={busy}><FeedbackAllowance allowance={allowance} error={allowanceError} refresh={() => void refreshFeedback()} /></div>

          {clip ? (
            <>
              <video key={clip.url} src={clip.url} controls playsInline preload="metadata" aria-label="Screen and voice recording preview" className="mb-3 aspect-video w-full rounded-lg bg-slate-950" />
              <p className="mb-4 text-sm text-slate-600">{recordingTime(clip.seconds)} · {(clip.bytes / (1024 * 1024)).toFixed(1)} MB · Screen and voice in one file</p>
              <p className="mb-4 text-sm text-slate-600">{submission?.requestId ? "Your recording is saved privately with its Roadmap request." : "Send this recording to create a Roadmap request as Tagging user. Individual names are not recorded."}</p>
              {sendError && <p role="alert" className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{sendError}</p>}
              {sending && <div role="status" className="mb-4 rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
                <p>{sendProgress < 100 ? `Uploading recording: ${sendProgress}%` : "Checking the recording and creating your request…"}</p>
                <progress value={sendProgress} max={100} aria-label="Recording upload progress" className="mt-2 w-full" />
                <p className="mt-1 text-xs">Keep this tab open until the request is saved.</p>
              </div>}
              {submission?.requestId && <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950">
                <p className="font-semibold">{submission.analysisState === "complete" ? "Request created with AI analysis" : "Recording saved and Roadmap request created"}</p>
                {submission.title && <p className="mt-1">{submission.title}</p>}
                {submission.analysisState === "failed" ? <p className="mt-1">AI analysis could not finish. The original recording is safe for the Consultant to review.</p>
                  : submission.analysisState !== "complete" && <p className="mt-1">{submission.analysisConfigured ? "AI is preparing the written request…" : "The recording is ready for review. AI analysis will run once the service is connected."}</p>}
                {submission.requestUrl && <a href={submission.requestUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold underline">Open Roadmap request</a>}
              </div>}
              <div className="flex flex-wrap gap-2">
                {!submission?.requestId && <button type="button" onClick={sendRecording} disabled={sending}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"><Send size={17} />{sending ? "Sending…" : sendError ? "Try sending again" : "Send to Roadmap"}</button>}
                <a href={clip.url} download={clip.filename} className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"><Download size={17} />Download recording</a>
                <button type="button" disabled={sending} onClick={() => { clearClip(); setPhase("idle"); setError(""); setNotice(""); }} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50">{submission?.requestId ? "Record another" : "Discard recording"}</button>
              </div>
              <p className="mt-4 text-xs text-slate-500">An accepted recording uses one shared request. Retrying the same recording uses no additional requests.</p>
            </>
          ) : (
            <>
              <p className="mb-4 text-sm text-slate-600">Explain a feature, bug or change while showing what you mean. In the sharing popup, choose <strong>Window</strong>, select the window showing this app, and allow your microphone. Sharing a window includes your mouse pointer; sharing a tab may hide it.</p>
              <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3"><Monitor size={20} className="mb-2 text-slate-600" /><p className="text-sm font-semibold">Screen + mouse</p></div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3"><Mic size={20} className="mb-2 text-slate-600" /><p className="text-sm font-semibold">Your explanation</p></div>
              </div>
              <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-950"><strong>Maximum recording: 2 minutes.</strong> You can stop earlier. Recording stops automatically when the countdown reaches zero.</p>
              {phase === "countdown" ? <div className="rounded-lg bg-red-50 p-5 text-center"><p className="text-sm text-red-800">Recording starts in</p><p role="status" aria-live="assertive" className="tabular-nums text-6xl font-bold text-red-700">{countdown}</p></div>
                : <button type="button" onClick={start} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"><Video size={18} />{phase === "requesting" ? "Waiting for screen and microphone permission…" : "Start screen and voice recording"}</button>}
              {busy && <button type="button" onClick={cancelSetup} className="mt-3 w-full rounded-lg border border-slate-300 p-2 text-sm font-semibold hover:bg-slate-50">Cancel</button>}
              <p className="mt-4 text-xs text-slate-500">You can navigate inside the app while recording. Everything visible in the shared window will be included.</p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
