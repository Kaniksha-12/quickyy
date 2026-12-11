"use client";

import { useState } from "react";
import { askAboutStep } from "@/lib/ask";

/**
 * The ask box: one question about this step, answered in her language.
 * It says plainly when it cannot answer instead of guessing.
 */
export default function AskBox({
  language,
  guideTitle,
  stepNumber,
  stepTitle,
  stepInstruction,
}: {
  language: string;
  guideTitle: string;
  stepNumber: number;
  stepTitle: string;
  stepInstruction: string;
}) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    const text = question.trim();
    if (!text) {
      setNote("Pehle apna sawaal likhiye.");
      return;
    }

    setBusy(true);
    setNote(null);
    setAnswer(null);

    try {
      setAnswer(
        await askAboutStep({ question: text, language, guideTitle, stepNumber, stepTitle, stepInstruction }),
      );
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Jawab nahi aaya.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      data-ask-box
      className="mt-3 flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/5 p-3"
    >
      <label className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-cream/70">Poochho</span>
        <textarea
          data-ask-question
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          rows={2}
          placeholder="Is screen ke baare mein kuch bhi poochhiye"
          className="w-full rounded-xl bg-black/25 px-3 py-2 text-base text-cream placeholder:text-cream/30 ring-1 ring-white/15 focus:outline-none focus:ring-white/35"
        />
      </label>

      <div className="flex items-center gap-2">
        <button
          type="button"
          data-ask-send
          onClick={() => void send()}
          disabled={busy}
          className="min-h-[44px] rounded-full bg-clay px-4 text-sm font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep disabled:opacity-50"
        >
          {busy ? "Poochh raha hoon" : "Poochho"}
        </button>
        <span className="text-xs text-cream/35">Sirf is kadam ke baare mein.</span>
      </div>

      {answer ? (
        <p data-ask-answer lang={language} className="rounded-xl bg-black/25 px-3 py-2 text-base text-cream">
          {answer}
        </p>
      ) : null}

      {note ? (
        <p data-ask-note className="text-sm text-cream/50">
          {note}
        </p>
      ) : null}
    </div>
  );
}
