/**
 * One question about the step in front of her. The answer comes from
 * `app/api/ask`, which holds the Gemini key on the server; nothing secret is in
 * this file or in the bundle it ends up in.
 */

export type AskInput = {
  question: string;
  language: string;
  guideTitle: string;
  stepNumber: number;
  stepTitle: string;
  stepInstruction: string;
};

/** Every way the route can say it could not answer. */
export type AskErrorCode =
  | "offline"
  | "sign-in-required"
  | "not-configured"
  | "rate-limited"
  | "busy"
  | "timeout"
  | "unreachable"
  | "key-refused"
  | "gemini-failed"
  | "no-answer"
  | "bad-json"
  | "empty-question";

const KNOWN: AskErrorCode[] = [
  "offline",
  "sign-in-required",
  "not-configured",
  "rate-limited",
  "busy",
  "timeout",
  "unreachable",
  "key-refused",
  "gemini-failed",
  "no-answer",
  "bad-json",
  "empty-question",
];

/** Carries the code, so the box can say something useful in her language. */
export class AskError extends Error {
  readonly code: AskErrorCode;

  constructor(code: AskErrorCode) {
    super(code);
    this.name = "AskError";
    this.code = code;
  }
}

export async function askAboutStep(input: AskInput): Promise<string> {
  let response: Response;
  try {
    response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new AskError("offline");
  }

  const body = (await response.json().catch(() => ({}))) as { answer?: string; error?: string };

  if (!response.ok) {
    throw new AskError(KNOWN.find((code) => code === body.error) ?? "gemini-failed");
  }

  const answer = (body.answer ?? "").trim();
  if (!answer) throw new AskError("no-answer");

  return answer;
}
