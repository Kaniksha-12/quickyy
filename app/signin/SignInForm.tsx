"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LanguageSwitch from "@/components/LanguageSwitch";
import { nextPath } from "@/lib/auth";
import { readAuthLink } from "@/lib/auth-link";
import { mirrorSession, SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";
import { signInWithEmail } from "@/lib/sync";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

/**
 * The one screen a signed-out visitor meets: why the app asks, one box for the
 * email, and the link that comes to the inbox. No password anywhere.
 */
export default function SignInForm() {
  const [language] = useUiLang();
  const t = (key: string) => uiText(language, key);

  const [email, setEmail] = useState("");
  const [note, setNote] = useState<string | null>(null);
  // Whether the line under the box is a failure, so it is announced as one.
  const [noteFailed, setNoteFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(SYNC_CONFIGURED);
  // A link that landed here instead of on its own page: the finisher in the
  // layout is exchanging it, so the form must not appear as if nothing happened.
  const [linkState, setLinkState] = useState<"none" | "finishing" | "failed">("none");

  // Already signed in on this phone? Go straight on, no second email.
  useEffect(() => {
    const link = readAuthLink(window.location.href);
    if (link.kind === "error") setLinkState("failed");
    else if (link.kind !== "none") setLinkState("finishing");

    const client = supabase();
    if (!client) {
      setChecking(false);
      return;
    }

    let alive = true;

    client.auth.getSession().then(({ data }) => {
      if (!alive) return;

      if (data.session) {
        mirrorSession(data.session);
        window.location.replace(nextPath());
        return;
      }

      setChecking(false);
    });

    return () => {
      alive = false;
    };
  }, []);

  async function send() {
    const address = email.trim();
    if (!address) {
      setNote(t("signin.badEmail"));
      setNoteFailed(true);
      return;
    }

    setBusy(true);
    setNote(null);
    setNoteFailed(false);

    try {
      await signInWithEmail(address, nextPath());
      setNote(t("signin.sent"));
    } catch (error) {
      setNote(error instanceof Error ? error.message : t("signin.failed"));
      setNoteFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="link-underline flex items-center gap-2 text-sm font-medium text-ink/75">
          <span aria-hidden>←</span> {t("signin.back")}
        </Link>
        <LanguageSwitch />
      </div>

      <div data-sign-in className="hard-card-sm mt-4 p-6">
        <h1 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
          {t("signin.title")}
        </h1>
        <p data-sign-in-why className="mt-2 text-base leading-relaxed text-ink/75">
          {t("signin.why")}
        </p>

        {linkState === "finishing" ? (
          <p data-sign-in-state="finishing" className="mt-4 text-base leading-relaxed text-ink/75">
            {t("signin.finishing")}
          </p>
        ) : !SYNC_CONFIGURED ? (
          <p data-sign-in-state="off" className="mt-4 text-sm text-ink/70">
            {t("signin.noCloud")}
          </p>
        ) : checking ? (
          <p data-sign-in-state="checking" className="mt-4 text-sm text-ink/70">
            {t("signin.checking")}
          </p>
        ) : (
          <div className="mt-5 flex flex-col gap-3">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink/80">{t("signin.email")}</span>
              <input
                data-sign-in-email
                type="email"
                aria-invalid={noteFailed || undefined}
                aria-describedby={note ? "signin-note" : undefined}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="min-h-[48px] w-full rounded-full border-2 border-ink/25 bg-paper px-4 text-base text-ink placeholder:text-ink/45 focus-visible:border-accent"
              />
            </label>

            <button
              type="button"
              data-sign-in-send
              onClick={() => void send()}
              disabled={busy}
              className="btn btn-primary min-h-[48px] w-fit px-6 text-base disabled:opacity-60"
            >
              {busy ? t("signin.sending") : t("signin.send")}
            </button>

            {note ? (
              <p
                data-sign-in-note
                id="signin-note"
                role={noteFailed ? "alert" : "status"}
                className="text-sm leading-relaxed text-ink/70"
              >
                {note}
              </p>
            ) : null}

            {linkState === "failed" ? (
              <p
                data-sign-in-link-failed
                role="alert"
                className="text-sm leading-relaxed text-ink/70"
              >
                {t("signin.linkFailed")}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
