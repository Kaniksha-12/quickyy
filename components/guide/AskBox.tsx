"use client";

import { useEffect, useState } from "react";
import { askAboutStep, AskError } from "@/lib/ask";
import { mirrorSession, supabase } from "@/lib/supabase/client";
import { uiText, type UiLang } from "@/lib/ui-copy";

const SEEN_KEY = "quickyy:ask:disclosure-seen";

// Same cap as MAX_QUESTION in app/api/ask/route.ts. The route trims a longer
// question, so the box stops the person at the same number instead of cutting
// their words without telling them.
const MAX_QUESTION_CHARS = 500;

/** One plain line per failure, so the box never sits there empty. */
function messageKey(error: unknown): string {
  const code = error instanceof AskError ? error.code : "";

  switch (code) {
    case "sign-in-required":
      return "ask.err.signIn";
    case "not-configured":
      return "ask.err.notConfigured";
    case "rate-limited":
    case "busy":
      return "ask.err.busy";
    case "timeout":
      return "ask.err.slow";
    case "offline":
      return "ask.err.offline";
    case "unreachable":
    case "key-refused":
    case "gemini-failed":
      return "ask.err.notWorking";
    default:
      return "ask.failed";
  }
}

/**
 * The ask box: one question about this step, answered in her language.
 * Before the first question it says plainly what leaves the phone, and it is
 * the same list the function actually sends. The box speaks the language the
 * guide is being read in.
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

  const boxLanguage: UiLang = language === "hi" ? "hi" : "en";
  const t = (key: string) => uiText(boxLanguage, key);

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
      setNote(t("ask.empty"));
      return;
    }

    setBusy(true);
    setNote(null);
    setAnswer(null);

    try {
      // The route reads a cookie for this, so refresh the session and the
      // cookie first: an hour-old tab should still be able to ask.
      const client = supabase();
      if (client) {
        const { data } = await client.auth.getSession();
        mirrorSession(data.session);
      }

      setAnswer(
        await askAboutStep({ question: text, language, guideTitle, stepNumber, stepTitle, stepInstruction }),
      );
    } catch (error) {
      setNote(t(messageKey(error)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      data-ask-box
      className="mt-3 flex flex-col gap-2 rounded-2xl border-2 border-ink/20 bg-paper-2 p-3"
    >
      <span className="text-sm font-bold text-ink/80">{t("ask.title")}</span>

      {seen === false ? (
        <div data-ask-disclosure className="flex flex-col gap-2 rounded-xl border-2 border-ink/20 bg-paper p-3">
          <p className="text-sm leading-relaxed text-ink/85">{t("ask.disclosure")}</p>
          <button
            type="button"
            data-ask-accept
            onClick={accept}
            className="btn btn-primary min-h-[44px] w-fit px-4 text-sm"
          >
            {t("ask.accept")}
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
              maxLength={MAX_QUESTION_CHARS}
              placeholder={t("ask.placeholder")}
              className="w-full rounded-xl border-2 border-ink/25 bg-paper px-3 py-2 text-base text-ink placeholder:text-ink/45 focus-visible:border-accent"
            />
          </label>

          {question.length >= MAX_QUESTION_CHARS - 100 ? (
            <span data-ask-count className="self-end text-xs text-ink/65">
              {question.length}/{MAX_QUESTION_CHARS}
            </span>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-ask-send
              onClick={() => void send()}
              disabled={busy}
              className="btn btn-primary min-h-[44px] px-4 text-sm disabled:opacity-60"
            >
              {busy ? t("ask.sending") : t("ask.send")}
            </button>
            <span className="text-xs text-ink/65">{t("ask.note")}</span>
          </div>
        </>
      ) : null}

      {answer ? (
        <p
          data-ask-answer
          lang={language}
          className="rounded-xl border-2 border-ink/20 bg-paper px-3 py-2 text-base text-ink"
        >
          {answer}
        </p>
      ) : null}

      {note ? (
        <p data-ask-note className="text-sm text-ink/70">
          {note}
        </p>
      ) : null}
    </div>
  );
}
