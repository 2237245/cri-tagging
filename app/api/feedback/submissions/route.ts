import { feedbackJson, feedbackSameOrigin } from "@/lib/feedback-server";
import { forwardSharedFeedback, smallFeedbackBody } from "@/lib/shared-feedback-server";

export const maxDuration = 120;

async function send(request: Request, operation: string) {
  if (!feedbackSameOrigin(request)) return feedbackJson({ error: "Send feedback from the Tagging app." }, 403);
  let body;
  try { body = await smallFeedbackBody(request); } catch { return feedbackJson({ error: "Invalid recording details." }, 400); }
  return forwardSharedFeedback(operation, "POST", body);
}

export const POST = (request: Request) => send(request, "reserve");
export const PATCH = (request: Request) => send(request, "complete");
