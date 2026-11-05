import { feedbackJson, feedbackSameOrigin } from "@/lib/feedback-server";
import { forwardSharedFeedback, smallFeedbackBody } from "@/lib/shared-feedback-server";

export async function POST(request: Request) {
  if (!feedbackSameOrigin(request)) return feedbackJson({ error: "Open feedback from the Tagging app." }, 403);
  let body;
  try { body = await smallFeedbackBody(request); } catch { return feedbackJson({ error: "Invalid recording details." }, 400); }
  return forwardSharedFeedback("status", "POST", body);
}
