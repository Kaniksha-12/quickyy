// quickyy's "poochho" function: one question about the step in front of her,
// answered by Gemini, in her language.
//
// The Gemini key lives in this function's environment and never reaches the
// browser. Nothing here runs until the function is deployed and the secret is
// set; the app shows no ask box until it is told the function is live.
//
// Deploy:  supabase functions deploy poochho
// Secret:  supabase secrets set GEMINI_API_KEY=...
// Test:    see Docs/poochho-gemini.md

const MODEL = "gemini-2.5-flash";
const MAX_QUESTION = 500;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Ask = {
  question?: string;
  language?: string;
  guideTitle?: string;
  stepNumber?: number;
  stepTitle?: string;
  stepInstruction?: string;
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

function prompt(ask: Ask): string {
  const language = (ask.language ?? "hi").trim();
  const question = (ask.question ?? "").trim().slice(0, MAX_QUESTION);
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
    `Their question: ${question}`,
    "",
    "Answer rules:",
    `- Answer in this language code: ${language}. Write in that language's own script.`,
    "- Two or three short sentences at most. Plain words, no jargon, no English unless the phone shows that word.",
    "- Only talk about the screen in front of them. Do not invent buttons, amounts, or screens you were not told about.",
    "- Never ask for a PIN, OTP, password or card number, and never tell them to share one.",
    "- If the answer is not in what you were given, say plainly that you are not sure and tell them to ask the person who made the guide.",
  ].join("\n");
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (request.method !== "POST") return json({ error: "method-not-allowed" }, 405);

  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ error: "not-configured" }, 503);

  let ask: Ask;
  try {
    ask = (await request.json()) as Ask;
  } catch {
    return json({ error: "bad-json" }, 400);
  }

  const question = (ask.question ?? "").trim();
  if (question.length === 0) return json({ error: "empty-question" }, 400);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt(ask) }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 300 },
      }),
    },
  );

  if (!response.ok) {
    // The key itself is never logged, only the status the service gave back.
    console.error("gemini refused the request", response.status);
    return json({ error: "gemini-failed", status: response.status }, 502);
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const answer = (data.candidates?.[0]?.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!answer) return json({ error: "no-answer" }, 502);

  return json({ answer });
});
