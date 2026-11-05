import { forwardSharedFeedback } from "@/lib/shared-feedback-server";

export async function GET() {
  return forwardSharedFeedback("allowance");
}
