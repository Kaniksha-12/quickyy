"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import LanguageSwitch from "@/components/LanguageSwitch";
import { AuthError, MIN_PASSWORD, signUpWithPassword } from "@/lib/auth-flows";
import { SYNC_CONFIGURED } from "@/lib/supabase/client";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

/**
 * The first of three screens: an email and a password. Supabase sends the
 * 6-digit code to that mail, and the next screen asks for it. When the project
 * has confirmation switched off there is no code to type, so the person is
 * signed in from here instead of being left on a screen waiting for a mail.
 */
export default function SignUpForm() {
  const [language] = useUiLang();
  const t = (key: string) => uiText(language, key);

  // Where to land once the code is right. Only a path on this site counts.
  const wanted = useSearchParams().get("next") ?? "";
  const next = wanted.startsWith("/") && !wanted.startsWith("//") ? wanted : "/guide";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    const address = email.trim();
    if (!address) {
      setNote(t("signup.badEmail"));
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setNote(t("signup.badPassword"));
      return;
    }

    setBusy(true);
    setNote(null);

    try {
      const outcome = await signUpWithPassword(address, password);

      if (outcome === "signed-in") {
        window.location.replace(next);
        return;
      }

      const params = new URLSearchParams({ email: address, next });
      window.location.replace(`/verify?${params.toString()}`);
    } catch (error) {
      setNote(
        error instanceof AuthError ? t(`auth.err.${error.kind}`) : t("auth.err.other"),
      );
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

      <div data-signup className="hard-card-sm mt-4 p-6">
        <h1 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
          {t("signup.title")}
        </h1>
        <p data-signup-why className="mt-2 text-base leading-relaxed text-ink/75">
          {t("signup.why")}
        </p>

        {!SYNC_CONFIGURED ? (
          <p data-signup-state="off" className="mt-4 text-sm text-ink/70">
            {t("signin.noCloud")}
          </p>
        ) : (
          <form onSubmit={(event) => void submit(event)} className="mt-5 flex flex-col gap-3">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink/80">{t("signup.email")}</span>
              <input
                data-signup-email
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="min-h-[48px] w-full rounded-full border-2 border-ink/25 bg-paper px-4 text-base text-ink placeholder:text-ink/45 focus:outline-none focus-visible:border-accent"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-bold text-ink/80">{t("signup.password")}</span>
              <input
                data-signup-password
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                className="min-h-[48px] w-full rounded-full border-2 border-ink/25 bg-paper px-4 text-base text-ink placeholder:text-ink/45 focus:outline-none focus-visible:border-accent"
              />
              <span className="text-sm text-ink/60">{t("signup.passwordHint")}</span>
            </label>

            <button
              type="submit"
              data-signup-submit
              disabled={busy}
              className="btn btn-primary min-h-[48px] w-fit px-6 text-base disabled:opacity-60"
            >
              {busy ? t("signup.busy") : t("signup.submit")}
            </button>

            {note ? (
              <p data-signup-note className="text-sm leading-relaxed text-ink/70">
                {note}
              </p>
            ) : null}

            <p className="text-sm text-ink/70">
              <Link
                href={`/signin?next=${encodeURIComponent(next)}`}
                className="link-underline font-semibold text-ink/85"
              >
                {t("signup.haveAccount")}
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
