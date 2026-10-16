"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Box,
  Camera,
  QrCode,
  Search,
  XCircle,
} from "lucide-react";
import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { AppShell } from "@/components/AppShell";
import { useDemoStore } from "@/lib/store";
import { decodeRecordSnapshot } from "@/lib/seeds";
import type { TrackingRecord } from "@/lib/types";

async function openCameraStream(): Promise<MediaStream> {
  const attempts: MediaStreamConstraints[] = [
    { video: { facingMode: { ideal: "environment" } }, audio: false },
    { video: true, audio: false },
  ];
  let lastError: unknown;
  for (const constraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

function resolveScannedText(
  raw: string,
  getRecordByCode: (code: string) => TrackingRecord | undefined
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (
    trimmed.includes("/open") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    if (!trimmed.includes("/open")) return null;
    const match = trimmed.match(/[?#&]s=([^&#]+)/);
    const token = match ? decodeURIComponent(match[1]) : "";
    if (!token || !decodeRecordSnapshot(token)) return null;
    return `/open?s=${encodeURIComponent(token)}`;
  }

  const found = getRecordByCode(trimmed);
  return found ? `/records/${found.id}` : null;
}

export default function ScanPage() {
  const router = useRouter();
  const { getRecordByCode } = useDemoStore();

  const [cameraState, setCameraState] = useState<
    "idle" | "starting" | "active" | "denied"
  >("idle");
  const [cameraMessage, setCameraMessage] = useState<string | null>(null);
  const [codeInput, setCodeInput] = useState("");
  const [lookupResult, setLookupResult] = useState<
    "none" | "unknown-code" | "unsupported-qr"
  >("none");

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scannerRef = useRef<IScannerControls | null>(null);
  const codeInputRef = useRef<HTMLInputElement | null>(null);
  const consumedRef = useRef(false);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const stopCamera = () => {
    scannerRef.current?.stop();
    scannerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStream(null);
  };

  useEffect(() => {
    return () => {
      scannerRef.current?.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // The video element is created only after the stream exists. Attach the
  // stream in this effect, which runs after that element is on the page.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;

    let cancelled = false;
    video.srcObject = stream;
    video.muted = true;

    const reader = new BrowserQRCodeReader(undefined, {
      delayBetweenScanAttempts: 300,
    });

    reader
      .decodeFromVideoElement(video, (result, _error, controls) => {
        if (cancelled || !result || consumedRef.current) return;
        const text = result.getText();
        const href = resolveScannedText(text, getRecordByCode);
        if (!href) {
          setLookupResult(
            text.includes("http") ? "unsupported-qr" : "unknown-code"
          );
          setCodeInput(text);
          return;
        }
        consumedRef.current = true;
        controls.stop();
        scannerRef.current = null;
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setStream(null);
        setCameraState("idle");
        router.push(href);
      })
      .then((controls) => {
        if (cancelled) {
          controls.stop();
          return;
        }
        scannerRef.current = controls;
      })
      .catch(() => {
        // The preview can still show if QR decoding cannot start.
      });

    return () => {
      cancelled = true;
      scannerRef.current?.stop();
      scannerRef.current = null;
    };
  }, [stream, getRecordByCode, router]);

  const handleStartCamera = async () => {
    setLookupResult("none");
    setCameraMessage(null);
    consumedRef.current = false;

    if (typeof window !== "undefined" && !window.isSecureContext) {
      setCameraState("denied");
      setCameraMessage(
        "This phone opened the demo over plain HTTP. Browsers only turn the camera on for localhost or an https address, so the in-app scanner cannot start here. Use the phone’s normal camera app on the label QR, or enter a code below."
      );
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraState("denied");
      setCameraMessage(
        "Camera access is not available in this browser. You can use your phone's normal camera app, enter a tracking code below, or open the sample box."
      );
      return;
    }

    setCameraState("starting");
    try {
      const nextStream = await openCameraStream();
      streamRef.current = nextStream;
      setStream(nextStream);
      setCameraState("active");
    } catch {
      setCameraState("denied");
      setCameraMessage(
        "Camera permission was denied or no camera was found. You can scan the QR with your phone's normal camera, enter a code below, or try the sample box."
      );
    }
  };

  const handleParsedInput = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    // Check if the user pasted a shared link or URL
    if (
      trimmed.includes("/open") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://")
    ) {
      if (!trimmed.includes("/open")) {
        setLookupResult("unsupported-qr");
        return;
      }
      const sMatch = trimmed.match(/[?#&]s=([^&#]+)/);
      const token = sMatch ? decodeURIComponent(sMatch[1]) : "";
      if (!token) {
        router.push("/open?s=invalid");
        return;
      }
      const decoded = decodeRecordSnapshot(token);
      if (!decoded) {
        router.push("/open?s=invalid");
        return;
      }
      router.push(`/open?s=${encodeURIComponent(token)}`);
      return;
    }

    // Look up tracking code in current browser's seeded and saved records
    const found = getRecordByCode(trimmed);
    if (found) {
      stopCamera();
      router.push(`/records/${found.id}`);
      return;
    }

    setLookupResult("unknown-code");
  };

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupResult("none");
    handleParsedInput(codeInput);
  };

  return (
    <AppShell
      title="Scan a label"
      subtitle="Open a part or box from its QR label or tracking code."
      backHref="/"
    >
      {/* 1. Start camera section */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">
              Camera scanner
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Point your camera at an identification label QR, or use your
              phone&apos;s normal camera app directly.
            </p>
          </div>
          <QrCode className="w-6 h-6 text-[#dc2626] shrink-0" />
        </div>

        {cameraState === "idle" && (
          <button
            type="button"
            onClick={handleStartCamera}
            className="w-full rounded bg-[#dc2626] hover:bg-[#b91c1c] text-white font-semibold py-3 px-4 text-sm inline-flex items-center justify-center gap-2 transition"
          >
            <Camera className="w-4 h-4" />
            <span>Start camera</span>
          </button>
        )}

        {cameraState === "starting" && (
          <div className="rounded bg-slate-100 p-4 text-center text-xs text-slate-600">
            Requesting camera permission...
          </div>
        )}

        {cameraState === "active" && (
          <div className="space-y-3">
            <div className="relative rounded-lg overflow-hidden bg-slate-950 aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-6 border-2 border-white/60 rounded-lg pointer-events-none" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600">
                Camera active. Position the QR inside the frame.
              </span>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setCameraState("idle");
                  consumedRef.current = false;
                }}
                className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700"
              >
                Stop camera
              </button>
            </div>
          </div>
        )}

        {cameraState === "denied" && (
          <div
            role="status"
            className="rounded-lg bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 space-y-2"
          >
            <div className="flex items-center gap-1.5 font-bold">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Camera unavailable</span>
            </div>
            <p>{cameraMessage}</p>
            <button
              type="button"
              onClick={handleStartCamera}
              className="px-3 py-1.5 rounded border border-amber-400 bg-white text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Try camera again
            </button>
          </div>
        )}
      </section>

      {/* 2. Enter a code or paste a shared link */}
      <section className="rounded-lg bg-white border border-slate-200 p-4 mb-4">
        <h2 className="font-display font-bold text-base text-slate-900 mb-1">
          Enter a code
        </h2>
        <p className="text-xs text-slate-600 mb-3">
          Type a tracking code on this device (such as{" "}
          <span className="font-semibold tabular-nums">
            BOX-C8201-WT-A-022
          </span>
          ) or paste a full shared label link.
        </p>

        <form onSubmit={handleCodeSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={codeInputRef}
              type="text"
              value={codeInput}
              onChange={(e) => {
                setCodeInput(e.target.value);
                setLookupResult("none");
              }}
              placeholder="Enter tracking code or shared link..."
              aria-label="Enter tracking code or shared link"
              className="w-full h-10 pl-9 pr-3 rounded bg-white border border-slate-300 text-sm text-slate-900"
            />
          </div>
          <button
            type="submit"
            className="px-4 h-10 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0"
          >
            Open
          </button>
        </form>

        {lookupResult === "unknown-code" && (
          <div
            role="alert"
            className="mt-3 rounded-lg bg-red-50 border border-red-200 p-3.5 text-xs text-red-950 space-y-2"
          >
            <div className="flex items-center gap-1.5 font-bold">
              <XCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>No record found on this device</span>
            </div>
            <p>
              No saved or seeded record matched &ldquo;{codeInput.trim()}&rdquo;
              in this browser.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setLookupResult("none");
                  codeInputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded border border-red-300 bg-white font-semibold text-red-900"
              >
                Edit code
              </button>
              <Link
                href="/records/R02"
                className="px-3 py-1.5 rounded bg-[#dc2626] text-white font-semibold"
              >
                Try sample box
              </Link>
            </div>
          </div>
        )}

        {lookupResult === "unsupported-qr" && (
          <div
            role="alert"
            className="mt-3 rounded-lg bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-950 space-y-2"
          >
            <div className="font-bold">This is not a label from this demo</div>
            <p>
              Only tracking codes and shared links created by this demo can be
              opened here.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleStartCamera}
                className="px-3 py-1.5 rounded border border-amber-400 bg-white font-semibold text-amber-900"
              >
                Scan again
              </button>
              <button
                type="button"
                onClick={() => {
                  setCodeInput("");
                  setLookupResult("none");
                  codeInputRef.current?.focus();
                }}
                className="px-3 py-1.5 rounded bg-slate-900 text-white font-semibold"
              >
                Enter a code
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3. Try sample box demonstration shortcut */}
      <section className="rounded-lg bg-white border border-slate-200 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0">
              <Box className="w-5 h-5 text-sky-700" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-slate-900">
                Try sample box
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Demonstration shortcut · Opens{" "}
                <span className="font-semibold tabular-nums">
                  BOX-C8201-WT-A-022
                </span>
              </div>
            </div>
          </div>
          <Link
            href="/records/R02"
            className="px-3.5 py-2 rounded bg-sky-700 hover:bg-sky-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <span>Try sample box</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
