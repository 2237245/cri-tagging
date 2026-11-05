import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function feedbackSettings() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  const roadmap = process.env.ROADMAP_URL;
  return url && key && roadmap ? { url, key, roadmap } : null;
}

export function localFeedbackDemo() {
  const settings = feedbackSettings();
  return process.env.NODE_ENV === "development" && Boolean(process.env.ROADMAP_DEMO_PASSWORD) && Boolean(process.env.ROADMAP_FEEDBACK_DEMO_EMAIL) &&
    Boolean(settings && ["127.0.0.1", "localhost"].includes(new URL(settings.url).hostname));
}

export async function feedbackClient() {
  const settings = feedbackSettings();
  if (!settings) return null;
  const jar = await cookies();
  return createServerClient(settings.url, settings.key, {
    cookieOptions: { name: "tagging-feedback-auth", httpOnly: true, sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => { for (const { name, value, options } of values) jar.set(name, value, { ...options, httpOnly: true }); },
    },
  });
}

export async function feedbackMember(client: NonNullable<Awaited<ReturnType<typeof feedbackClient>>>) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  const { data: member } = await client.from("member_profiles").select("id, display_name, role")
    .eq("id", data.user.id).eq("active", true).maybeSingle();
  return member ? { id: member.id as string, displayName: member.display_name as string, role: member.role as string } : null;
}

export function feedbackJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function feedbackSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    const source = new URL(origin);
    // Next.js can use localhost in request.url even when the app was opened at
    // 127.0.0.1. Host retains the browser-facing hostname and port.
    return source.origin === origin && source.host === host && source.protocol === new URL(request.url).protocol;
  } catch { return false; }
}
