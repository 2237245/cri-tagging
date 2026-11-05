import { feedbackClient, feedbackJson, feedbackMember, feedbackSameOrigin, localFeedbackDemo } from "@/lib/feedback-server";

export async function GET() {
  const client = await feedbackClient();
  if (!client) return feedbackJson({ configured: false, member: null, localDemo: false });
  const member = await feedbackMember(client);
  return feedbackJson({ configured: true, member, localDemo: localFeedbackDemo() });
}

export async function POST(request: Request) {
  if (!feedbackSameOrigin(request)) return feedbackJson({ error: "Open this form from the Tagging app." }, 403);
  const client = await feedbackClient();
  if (!client) return feedbackJson({ error: "Feedback sign-in is not configured yet." }, 503);
  if (Number(request.headers.get("content-length")) > 4096) return feedbackJson({ error: "The sign-in form is too large." }, 413);
  let input: Record<string, unknown>;
  try { input = await request.json(); } catch { return feedbackJson({ error: "Enter your sign-in details." }, 400); }
  if (!input || typeof input !== "object") return feedbackJson({ error: "Enter your sign-in details." }, 400);
  const demo = input.demo === "member" && localFeedbackDemo();
  const email = demo ? process.env.ROADMAP_FEEDBACK_DEMO_EMAIL : input.email;
  const password = demo ? process.env.ROADMAP_DEMO_PASSWORD : input.password;
  if (typeof email !== "string" || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" || !password || Buffer.byteLength(password, "utf8") > 72) {
    return feedbackJson({ error: "Enter a valid email and password." }, 400);
  }
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return feedbackJson({ error: error.status === 429 ? "Too many sign-in attempts. Wait a moment and try again." : "Sign-in failed. Check your Roadmap email and password." }, error.status === 429 ? 429 : 401);
  const member = await feedbackMember(client);
  if (!member) {
    await client.auth.signOut({ scope: "local" });
    return feedbackJson({ error: "An active Roadmap account is required." }, 403);
  }
  return feedbackJson({ configured: true, member, localDemo: localFeedbackDemo() });
}

export async function DELETE(request: Request) {
  if (!feedbackSameOrigin(request)) return feedbackJson({ error: "Open this form from the Tagging app." }, 403);
  const client = await feedbackClient();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) return feedbackJson({ error: "Could not sign out. Try again." }, 503);
  }
  return feedbackJson({ configured: Boolean(client), member: null, localDemo: localFeedbackDemo() });
}
