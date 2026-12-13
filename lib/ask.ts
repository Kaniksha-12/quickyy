import { SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";

/** The ask box stays hidden until the function behind it is deployed. */
export const ASK_ON = process.env.NEXT_PUBLIC_POOCHHO === "on";

export type AskInput = {
  question: string;
  language: string;
  guideTitle: string;
  stepNumber: number;
  stepTitle: string;
  stepInstruction: string;
};

/**
 * One question about the step in front of her. The answer comes from the
 * poochho function; the Gemini key lives there and never reaches this code.
 */
export async function askAboutStep(input: AskInput): Promise<string> {
  const client = supabase();
  if (!ASK_ON || !SYNC_CONFIGURED || !client) throw new Error("Ask is not on yet.");

  const { data } = await client.auth.getSession();
  if (!data.session) throw new Error("Sign in to use Ask.");

  const url = `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")}/functions/v1/poochho`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error("No internet. Try again in a moment.");
  }

  const body = (await response.json().catch(() => ({}))) as { answer?: string; error?: string };

  if (!response.ok) {
    throw new Error(
      body.error === "not-configured"
        ? "Ask is not ready yet."
        : "No answer came back. Try again.",
    );
  }

  const answer = (body.answer ?? "").trim();
  if (!answer) throw new Error("The answer came back empty. Try again.");

  return answer;
}

