// The ask box's one job: take a question about the step in front of the reader,
// ask Gemini, and send back two or three short sentences in the same language.
//
// The key is read from this server's environment (GEMINI_API_KEY) and stays
// here. It is not a NEXT_PUBLIC_ variable, so it never reaches the browser, and
// nothing in this file echoes it back or logs it.

import { cookies } from "next/headers";
import { ACCESS_COOKIE, userForToken } from "@/lib/auth";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const MAX_QUESTION = 500;
const MAX_OUTPUT_TOKENS = 700;
const TIMEOUT_MS = 20_000;

// Best effort only. A serverless instance forgets this map when it goes cold,
// so it slows a burst down; it is not a quota.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 30;
const recent = new Map<string, number[]>();

type Ask = {
  question?: string;
  language?: string;
  guideTitle?: string;
  stepNumber?: number;
  stepTitle?: string;
  stepInstruction?: string;
};

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

/** The guide is read in one language, so the answer comes back in that one. */
function languageLine(code: string): string {
  if (code === "en") return "Write the answer in plain English.";
  if (code === "hi")
    return "Write the answer in Hinglish: Hindi words in Roman script, the way the guide's own lines are written.";
  return `Write the answer in this language, in its own script: ${code}.`;
}

function prompt(ask: Ask): string {
  const language = (ask.language ?? "en").trim();
  const step = [
    ask.guideTitle ? `Guide: ${ask.guideTitle}` : "",
    ask.stepNumber ? `Step ${ask.stepNumber}` : "",
    ask.stepTitle ? `Step name: ${ask.stepTitle}` : "",
    ask.stepInstruction ? `What this step says: ${ask.stepInstruction}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return [
    "You help an older person in India follow a phone guide, one step at a time.",
    "They are on this step right now:",
    step || "(no step given)",
    "",
    `Their question: ${(ask.question ?? "").trim()}`,
    "",
    "Your only job is to say where something is on the screen and what it is for.",
    "",
    "Answer rules:",
    `- ${languageLine(language)}`,
    "- Two or three short sentences at most. Plain words, no jargon, no English unless the phone shows that word.",
    "- Name the field or button, where it sits, and what it asks for. Nothing more.",
    "- Never write an amount, a person's name, a phone number, an account number, a UPI ID, a consumer number, an OTP, a PIN or a password, not even one that appears in the step above. Everything in that step belongs to whoever made the guide, and it is an example, not this person's own.",
    "- Never tell them to enter, type, choose or confirm a particular value. Say which box it goes in, and leave the value to them.",
    "- If they ask you for a value, say plainly that you cannot give one: they have to use their own details, and the person who made the guide can tell them what goes there.",
    "- Never ask for a PIN, OTP, password or card number, and never tell them to share one.",
    "- Do not invent buttons, amounts, or screens you were not told about.",
    "- If the answer is not in what you were given, say plainly that you are not sure and tell them to ask the person who made the guide.",
  ].join("\n");
}

function overLimit(ip: string): boolean {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((at) => now - at < WINDOW_MS);

  if (times.length >= MAX_PER_WINDOW) {
    recent.set(ip, times);
    return true;
  }

  times.push(now);
  recent.set(ip, times);
  if (recent.size > 1000) recent.clear();

  return false;
}

export async function POST(request: Request): Promise<Response> {
  // Asking costs money and answers questions about a guide, so it needs a real
  // session. The cookie is checked with Supabase before anything else runs,
  // which means a request with no session never reaches Gemini.
  const token = (await cookies()).get(ACCESS_COOKIE)?.value ?? "";
  const user = token ? await userForToken(token) : null;
  if (!user) return json({ error: "sign-in-required" }, 401);

  const key = (process.env.GEMINI_API_KEY ?? "").trim();
  if (!key) return json({ error: "not-configured" }, 503);

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (overLimit(ip)) return json({ error: "rate-limited" }, 429);

  let ask: Ask;
  try {
    ask = (await request.json()) as Ask;
  } catch {
    return json({ error: "bad-json" }, 400);
  }

  const question = (ask.question ?? "").trim().slice(0, MAX_QUESTION);
  if (!question) return json({ error: "empty-question" }, 400);

  const model = (process.env.GEMINI_MODEL ?? "").trim() || DEFAULT_MODEL;

  let response: Response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt({ ...ask, question }) }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: MAX_OUTPUT_TOKENS },
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
  } catch (error) {
    const timedOut =
      error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return json({ error: timedOut ? "timeout" : "unreachable" }, timedOut ? 504 : 502);
  }

  if (response.status === 429) return json({ error: "busy" }, 429);

  if (response.status === 400 || response.status === 401 || response.status === 403) {
    // A key that is not accepted, or a model name this key cannot use. The
    // status is worth a log line; the key itself never goes near one.
    console.error("gemini refused the key or the request", response.status);
    return json({ error: "key-refused" }, 502);
  }

  if (!response.ok) {
    console.error("gemini failed", response.status);
    return json({ error: "gemini-failed" }, 502);
  }

  const data = (await response.json().catch(() => ({}))) as {
    candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
  };
  const answer = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!answer) return json({ error: "no-answer" }, 502);

  return json({ answer });
}
