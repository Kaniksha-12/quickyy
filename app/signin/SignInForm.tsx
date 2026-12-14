"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import LanguageSwitch from "@/components/LanguageSwitch";
import { nextPath } from "@/lib/auth";
import { AuthError, sendCodeAgain, signInWithPasswordNow } from "@/lib/auth-flows";
import { mirrorSession, SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";
import { signInWithEmail } from "@/lib/sync";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

/**
 * The way back in for someone who already has an account: email and password.
 * An account that never had its code typed lands on the code screen instead,
 * with a fresh code already sent, because that is the only thing standing
 * between them and the app.
 *
 * The email link is still here, one tap down. It is how everyone signed in
 * before passwords existed, and a person who never set one should not be shut
 * out of their own guides.
 */
export default function SignInForm() {
  const [language] = useUiLang();
  const t = (key: string) => uiText(language, key);

  const [mode, setMode] = useState<"password" | "link">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Already signed in on this phone? Go straight on, no second email.
  useEffect(() => {
    const client = supabase();
    if (!client) return;

    let alive = true;

    client.auth.getSession().then(({ data }) => {
      if (!alive) return;

      if (data.session) {
        mirrorSession(data.session);
        window.location.replace(nextPath());
      }
    });

    return () => {
      alive = false;
    };
  }, []);

  async function logIn(event: FormEvent) {
    event.preventDefault();

    const address = email.trim();
    if (!address) {
      setNote(t("signin.badEmail"));
      return;
    }
    if (!password) {
      setNote(t("login.badPassword"));
      return;
    }

    setBusy(true);
    setNote(null);

    try {
      await signInWithPasswordNow(address, password);
      window.location.replace(nextPath());
    } catch (error) {
      if (error instanceof AuthError && error.kind === "unverified") {
        // A code is what is missing, so send a fresh one and put the box up.
        try {
          await sendCodeAgain(address);
        } catch {
          // A slow resend is not worth blocking the screen they need.
        }

        const params = new URLSearchParams({ email: address, next: nextPath(), again: "1" });
        window.location.replace(`/verify?${params.toString()}`);
        return;
      }

      setNote(
        error instanceof AuthError ? t(`auth.err.${error.kind}`) : t("auth.err.other"),
      );
      setBusy(false);
    }
  }

  async function sendLink(event: FormEvent) {
    event.preventDefault();

    const address = email.trim();
    if (!address) {
      setNote(t("signin.badEmail"));
      return;
    }

    setBusy(true);
    setNote(null);

    try {
      await signInWithEmail(address, nextPath());
      setNote(t("signin.sent"));
    } catch (error) {
      setNote(error instanceof Error ? error.message : t("signin.failed"));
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
          {mode === "password" ? t("login.why") : t("signin.why")}
        </p>

        {!SYNC_CONFIGURED ? (
          <p data-sign-in-state="off" className="mt-4 text-sm text-ink/70">
            {t("signin.noCloud")}
          </p>
        ) : mode === "password" ? (
          <form
            onSubmit={(event) => void logIn(event)}
            className="mt-5 flex flex-col gap-3"
          >
            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink/80">{t("signin.email")}</span>
              <input
                data-sign-in-email
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="min-h-[48px] w-full rounded-full border-2 border-ink/25 bg-paper px-4 text-base text-ink placeholder:text-ink/45 focus:outline-none focus-visible:border-accent"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink/80">{t("login.password")}</span>
              <input
                data-sign-in-password
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                className="min-h-[48px] w-full rounded-full border-2 border-ink/25 bg-paper px-4 text-base text-ink placeholder:text-ink/45 focus:outline-none focus-visible:border-accent"
              />
            </label>

            <button
              type="submit"
              data-sign-in-submit
              disabled={busy}
              className="btn btn-primary min-h-[48px] w-fit px-6 text-base disabled:opacity-60"
            >
              {busy ? t("login.busy") : t("login.submit")}
            </button>

            {note ? (
              <p data-sign-in-note className="text-sm leading-relaxed text-ink/70">
                {note}
              </p>
            ) : null}

            <p className="text-sm text-ink/70">
              <a
                href="/signup"
                data-sign-in-signup
                onClick={(event) => {
                  // The page they were opening rides along, so the code screen
                  // can put them back on it.
                  event.preventDefault();
                  window.location.replace(`/signup?next=${encodeURIComponent(nextPath())}`);
                }}
                className="link-underline w-fit font-semibold text-ink/85"
              >
                {t("login.newHere")}
              </a>
            </p>

            <button
              type="button"
              data-sign-in-mode="link"
              onClick={() => {
                setMode("link");
                setNote(null);
              }}
              className="link-underline w-fit min-h-[40px] text-sm font-medium text-ink/70"
            >
              {t("login.useLink")}
            </button>
          </form>
        ) : (
          <form
            onSubmit={(event) => void sendLink(event)}
            className="mt-5 flex flex-col gap-3"
          >
            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink/80">{t("signin.email")}</span>
              <input
                data-sign-in-email
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="min-h-[48px] w-full rounded-full border-2 border-ink/25 bg-paper px-4 text-base text-ink placeholder:text-ink/45 focus:outline-none focus-visible:border-accent"
              />
            </label>

            <button
              type="submit"
              data-sign-in-send
              disabled={busy}
              className="btn btn-primary min-h-[48px] w-fit px-6 text-base disabled:opacity-60"
            >
              {busy ? t("signin.sending") : t("signin.send")}
            </button>

            {note ? (
              <p data-sign-in-note className="text-sm leading-relaxed text-ink/70">
                {note}
              </p>
            ) : null}

            <button
              type="button"
              data-sign-in-mode="password"
              onClick={() => {
                setMode("password");
                setNote(null);
              }}
              className="link-underline w-fit min-h-[40px] text-sm font-medium text-ink/70"
            >
              {t("login.usePassword")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
