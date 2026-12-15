// The "I am stuck" button's one job: send this person a mail about the step
// they are on, with the guide's link in it.
//
// The address comes from the session, never from the request, so this route
// cannot be used to post anything anywhere else. The Brevo key is read from
// this server's environment and stays here; it is not a NEXT_PUBLIC_ variable
// and nothing in this file echoes it back or logs it.

import { cookies } from "next/headers";
import { ACCESS_COOKIE, userForToken } from "@/lib/auth";
import { DEMO_PATH, bodyOf, when } from "@/lib/help-mail";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const MAX_TEXT = 120;
const TIMEOUT_MS = 15_000;

// Best effort only, like the ask box's brake: a cold serverless instance
// forgets this map, so it slows a burst down rather than setting a quota.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

type Stuck = {
  guideTitle?: string;
  stepNumber?: number;
  stepTitle?: string;
  language?: string;
  sharePath?: string;
};

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function overLimit(id: string): boolean {
  const now = Date.now();
  const times = (recent.get(id) ?? []).filter((at) => now - at < WINDOW_MS);

  if (times.length >= MAX_PER_WINDOW) {
    recent.set(id, times);
    return true;
  }

  times.push(now);
  recent.set(id, times);
  if (recent.size > 1000) recent.clear();

  return false;
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, MAX_TEXT) : "";
}

/** Only a path on this site, and only a guide link. A full URL is dropped. */
function guidePath(value: unknown): string | null {
  const path = typeof value === "string" ? value.trim() : "";
  return /^\/g\/[A-Za-z0-9_-]{1,64}$/.test(path) ? path : null;
}

export async function POST(request: Request): Promise<Response> {
  // The mail is sent as this app, so it needs a real session: no cookie, no mail.
  const token = (await cookies()).get(ACCESS_COOKIE)?.value ?? "";
  const user = token ? await userForToken(token) : null;
  if (!user) return json({ error: "sign-in-required" }, 401);

  const to = (user.email ?? "").trim();
  if (!to) return json({ error: "no-email" }, 400);

  const key = (process.env.BREVO_API_KEY ?? "").trim();
  const fromEmail = (process.env.HELP_FROM_EMAIL ?? "").trim();
  if (!key || !fromEmail) return json({ error: "not-configured" }, 503);

  if (overLimit(user.id)) return json({ error: "rate-limited" }, 429);

  let stuck: Stuck;
  try {
    stuck = (await request.json()) as Stuck;
  } catch {
    return json({ error: "bad-json" }, 400);
  }

  const guide = clean(stuck.guideTitle);
  const stepTitle = clean(stuck.stepTitle);
  if (!guide) return json({ error: "no-guide" }, 400);

  const stepNumber = Number.isFinite(stuck.stepNumber) ? Math.trunc(Number(stuck.stepNumber)) : 0;

  const path = guidePath(stuck.sharePath);
  const origin = (process.env.SITE_URL ?? "").trim().replace(/\/+$/, "") || new URL(request.url).origin;
  const link = path ? `${origin}${path}` : null;

  // The sample guide is the same address for everyone and carries nothing of
  // this person's, so it always goes in: a stuck person then has an example.
  const demo = `${origin}${DEMO_PATH}`;

  const hinglish = (stuck.language ?? "").toLowerCase() === "hi";
  const fromName = (process.env.HELP_FROM_NAME ?? "").trim() || "quickyy";
  const message = bodyOf({ guide, stepNumber, stepTitle, link, demo, hinglish, at: when() });

  let response: Response;
  try {
    response = await fetch(BREVO_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": key,
      },
      body: JSON.stringify({
        sender: { name: fromName, email: fromEmail },
        to: [{ email: to }],
        subject: message.subject,
        htmlContent: message.html,
        textContent: message.text,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut =
      error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return json({ error: timedOut ? "timeout" : "unreachable" }, timedOut ? 504 : 502);
  }

  if (response.status === 401 || response.status === 403) {
    console.error("brevo refused the key", response.status);
    return json({ error: "key-refused" }, 502);
  }

  if (response.status === 400) {
    // Usually a sender address Brevo has not verified, or a blocked recipient.
    console.error("brevo refused the message", response.status);
    return json({ error: "sender-refused" }, 502);
  }

  if (!response.ok) {
    console.error("brevo failed", response.status);
    return json({ error: "send-failed" }, 502);
  }

  return json({ sent: true });
}
