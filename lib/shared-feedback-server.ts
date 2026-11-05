import "server-only";
import { feedbackJson } from "./feedback-server";

export async function forwardSharedFeedback(path: string, method = "GET", body?: unknown) {
  const roadmap = process.env.ROADMAP_URL;
  const secret = process.env.FEEDBACK_INTEGRATION_SECRET;
  if (!roadmap || !secret) return feedbackJson({ error: "Feedback sending is not connected yet. You can still record and download a preview." }, 503);
  try {
    const response = await fetch(new URL(`/api/feedback/shared/${path}`, roadmap), {
      method, cache: "no-store", signal: AbortSignal.timeout(90000),
      headers: { Authorization: `Bearer ${secret}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await response.json();
    if (data.requestPath) data.requestUrl = new URL(data.requestPath, roadmap).href;
    return feedbackJson(data, response.status);
  } catch { return feedbackJson({ error: "Roadmap could not be reached. Your recording is still on this device; try again." }, 503); }
}

export async function smallFeedbackBody(request: Request) {
  const text = await request.text();
  if (Buffer.byteLength(text) > 8192) throw new Error("Feedback details are too large.");
  return JSON.parse(text);
}
