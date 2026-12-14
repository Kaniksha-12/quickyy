"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import LanguageSwitch from "@/components/LanguageSwitch";
import { AuthError, CODE_DIGITS, sendCodeAgain, verifySignupCode } from "@/lib/auth-flows";
import { SYNC_CONFIGURED } from "@/lib/supabase/client";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

/**
 * The second screen: the code from the mail, typed once. A right code hands
 * back a session and the person lands on the guide they were opening. The
 * email comes from the address bar, so a reload keeps working and nobody has
 * to type it twice.
 */
export default function VerifyForm() {
  const [language] = useUiLang();
  const t = (key: string, values?: Record<string, string | number>) =>
    uiText(language, key, values);

  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const again = params.get("again") === "1";

  // Where to go once the code is right. Only a path on this site is accepted.
  const wanted = params.get("next") ?? "";
  const next = wanted.startsWith("/") && !wanted.startsWith("//") ? wanted : "/guide";

  const [code, setCode] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();

    if (code.length < CODE_DIGITS) {
      setNote(t("verify.badCode"));
      return;
    }

    setBusy(true);
    setNote(null);

    try {
      await verifySignupCode(email, code);
      window.location.replace(next);
    } catch (error) {
      setNote(
        error instanceof AuthError ? t(`auth.err.${error.kind}`) : t("auth.err.other"),
      );
      setBusy(false);
    }
  }

  async function resend() {
    setResending(true);
    setNote(null);

    try {
      await sendCodeAgain(email);
      setNote(t("verify.resent"));
    } catch (error) {
      setNote(
        error instanceof AuthError ? t(`auth.err.${error.kind}`) : t("auth.err.other"),
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/signin?next=${encodeURIComponent(next)}`}
          className="link-underline flex items-center gap-2 text-sm font-medium text-ink/75"
        >
          <span aria-hidden>←</span> {t("verify.wrongEmail")}
        </Link>
        <LanguageSwitch />
      </div>

      <div data-verify className="hard-card-sm mt-4 p-6">
        <h1 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
          {t("verify.title")}
        </h1>

        {!email ? (
          <p data-verify-state="no-email" className="mt-4 text-base leading-relaxed text-ink/75">
            {t("verify.noEmail")}{" "}
            <Link
              href={`/signup?next=${encodeURIComponent(next)}`}
              className="link-underline font-semibold text-ink/85"
            >
              {t("signup.submit")}
            </Link>
          </p>
        ) : (
          <>
            <p data-verify-why className="mt-2 text-base leading-relaxed text-ink/75">
              {again ? t("verify.sentAgain", { email }) : t("verify.why", { email })}
            </p>

            {!SYNC_CONFIGURED ? (
              <p data-verify-state="off" className="mt-4 text-sm text-ink/70">
                {t("signin.noCloud")}
              </p>
            ) : (
              <form onSubmit={(event) => void submit(event)} className="mt-5 flex flex-col gap-3">
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-bold text-ink/80">{t("verify.code")}</span>
                  <input
                    data-verify-code
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="123456"
                    className="min-h-[48px] w-40 rounded-full border-2 border-ink/25 bg-paper px-4 text-center text-xl tracking-[0.3em] text-ink placeholder:text-ink/35 focus:outline-none focus-visible:border-accent"
                  />
                </label>

                <button
                  type="submit"
                  data-verify-submit
                  disabled={busy}
                  className="btn btn-primary min-h-[48px] w-fit px-6 text-base disabled:opacity-60"
                >
                  {busy ? t("verify.busy") : t("verify.submit")}
                </button>

                {note ? (
                  <p data-verify-note className="text-sm leading-relaxed text-ink/70">
                    {note}
                  </p>
                ) : null}

                <button
                  type="button"
                  data-verify-resend
                  onClick={() => void resend()}
                  disabled={resending}
                  className="link-underline w-fit min-h-[40px] text-sm font-semibold text-ink/75 disabled:opacity-60"
                >
                  {resending ? t("verify.resending") : t("verify.resend")}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
