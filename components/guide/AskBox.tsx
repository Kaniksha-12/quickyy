"use client";

import { useEffect, useState } from "react";
import { askAboutStep } from "@/lib/ask";

const SEEN_KEY = "quickyy:ask:disclosure-seen";

/**
 * The ask box: one question about this step, answered in her language.
 * Before the first question it says plainly what leaves the phone, and it is
 * the same list the function actually sends.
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
  const [seen, setSeen] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      setSeen(window.localStorage.getItem(SEEN_KEY) === "yes");
    } catch {
      setSeen(false);
    }
  }, []);

  function accept() {
    try {
      window.localStorage.setItem(SEEN_KEY, "yes");
    } catch {
      // Private mode: the notice shows again next time, which is the safe way.
    }

    setSeen(true);
  }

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
      <span className="text-sm font-semibold text-cream/70">Poochho</span>

      {seen === false ? (
        <div data-ask-disclosure className="flex flex-col gap-2 rounded-xl bg-black/25 p-3">
          <p className="text-sm text-cream/80">
            Poochho aapka sawaal Google ko bhejta hai. Saath mein yeh bhi jaata hai: guide ka naam, kadam ka
            number, kadam ka title, is kadam ki line, aur aapne kaunsi bhasha chuni hai. Screenshot nahi jaata.
            Jawab aapke phone par wapas aata hai.
          </p>
          <button
            type="button"
            data-ask-accept
            onClick={accept}
            className="min-h-[44px] w-fit rounded-full bg-clay px-4 text-sm font-semibold text-[#2a1810]"
          >
            Samajh gaya
          </button>
        </div>
      ) : null}

      {seen ? (
        <>
          <label className="flex flex-col gap-2">
            <textarea
              data-ask-question
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              rows={2}
              placeholder="Is screen ke baare mein kuch bhi poochhiye"
              className="w-full rounded-xl bg-black/25 px-3 py-2 text-base text-cream placeholder:text-cream/30 ring-1 ring-white/15 focus:outline-none focus:ring-white/35"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-ask-send
              onClick={() => void send()}
              disabled={busy}
              className="min-h-[44px] rounded-full bg-clay px-4 text-sm font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep disabled:opacity-50"
            >
              {busy ? "Poochh raha hoon" : "Poochho"}
            </button>
            <span className="text-xs text-cream/35">Sawaal Google ko jaata hai. Screenshot nahi.</span>
          </div>
        </>
      ) : null}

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
