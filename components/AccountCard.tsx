"use client";

import Link from "next/link";
import LanguageSwitch from "@/components/LanguageSwitch";
import { uiText, type UiLang } from "@/lib/ui-copy";

export type AccountState = "checking" | "signed-in" | "signed-out" | "off";

/**
 * The account card, in the same shape as the sign-in card so the two screens
 * look like one app. It holds no session of its own: the panel above it hands
 * down the email and what Sign out does.
 */
export default function AccountCard({
  language,
  state,
  email,
  busy,
  note,
  onSignOut,
}: {
  language: UiLang;
  state: AccountState;
  email: string | null;
  busy: boolean;
  note: string | null;
  onSignOut: () => void;
}) {
  const t = (key: string) => uiText(language, key);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/guide" className="link-underline flex items-center gap-2 text-sm font-medium text-ink/75">
          <span aria-hidden>←</span> {t("account.back")}
        </Link>
        <LanguageSwitch />
      </div>

      <div data-account className="hard-card-sm mt-4 p-6">
        <h1 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
          {t("account.title")}
        </h1>

        {state === "checking" ? (
          <p data-account-state="checking" className="mt-4 text-sm text-ink/70">
            {t("account.checking")}
          </p>
        ) : state === "off" ? (
          <p data-account-state="off" className="mt-4 text-sm text-ink/70">
            {t("account.off")}
          </p>
        ) : state === "signed-out" ? (
          <>
            <p data-account-state="signed-out" className="mt-4 text-base leading-relaxed text-ink/75">
              {t("account.signedOut")}
            </p>
            <Link
              href="/signin"
              className="btn btn-primary mt-4 inline-flex min-h-[48px] items-center px-6 text-base"
            >
              {t("account.signIn")}
            </Link>
          </>
        ) : (
          <>
            <p className="mt-4 text-sm font-bold text-ink/80">{t("account.signedInAs")}</p>
            <p data-account-email className="mt-1 break-all text-lg text-ink">
              {email ?? ""}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">{t("account.why")}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-account-signout
                onClick={onSignOut}
                disabled={busy}
                className="btn btn-primary min-h-[48px] px-6 text-base disabled:opacity-60"
              >
                {busy ? t("account.signingOut") : t("account.signOut")}
              </button>
              <Link href="/guide" className="link-underline text-sm font-semibold text-ink/75">
                {t("account.guides")}
              </Link>
            </div>
          </>
        )}

        {note ? (
          <p data-account-note className="mt-3 text-sm leading-relaxed text-ink/70">
            {note}
          </p>
        ) : null}
      </div>
    </div>
  );
}
