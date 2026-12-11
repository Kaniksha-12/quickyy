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
  if (!ASK_ON || !SYNC_CONFIGURED || !client) throw new Error("Poochho abhi chalu nahi hai.");

  const { data } = await client.auth.getSession();
  if (!data.session) throw new Error("Poochho se poochhne ke liye sign in kijiye.");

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
    throw new Error("Internet nahi mila. Thodi der baad poochhiye.");
  }

  const body = (await response.json().catch(() => ({}))) as { answer?: string; error?: string };

  if (!response.ok) {
    throw new Error(
      body.error === "not-configured"
        ? "Poochho abhi taiyaar nahi hai."
        : "Jawab nahi aaya. Dobara koshish kijiye.",
    );
  }

  const answer = (body.answer ?? "").trim();
  if (!answer) throw new Error("Jawab khali aaya. Dobara koshish kijiye.");

  return answer;
}
