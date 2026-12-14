"use client";

import { useEffect, useState } from "react";import Link from "next/link";
import GuideSession from "@/components/guide/GuideSession";
import { availableLanguages, getDefaultLanguage, textFor, type Guide } from "@/lib/guides";
import { fetchPublishedGuide } from "@/lib/share";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

type State =
  | { kind: "loading" }
  | { kind: "off" }
  | { kind: "missing" }
  | { kind: "failed" }
  | { kind: "ready"; guide: Guide };

/**
 * A published guide played for whoever opened the link: the same steps, ring,
 * language buttons and spoken line, and nothing that belongs to the owner.
 */
export default function PublicGuide({ id }: { id: string }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [languageCode, setLanguageCode] = useState(getDefaultLanguage());
  const [uiLanguage] = useUiLang();
  const t = (key: string) => uiText(uiLanguage, key);

  useEffect(() => {
    let alive = true;

    fetchPublishedGuide(id)
      .then((result) => {
        if (!alive) return;

        if (result.kind === "ready") setState({ kind: "ready", guide: result.guide });
        else setState({ kind: result.kind });
      })
      .catch(() => {
        if (alive) setState({ kind: "failed" });
      });

    return () => {
      alive = false;
    };
  }, [id]);

  // A screenshot fetched from the bucket is a blob URL for this render only.
  useEffect(() => {
    if (state.kind !== "ready") return;

    const urls = state.guide.steps
      .map((step) => step.image)
      .filter((image) => image.startsWith("blob:"));

    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, [state]);

  if (state.kind === "loading") {
    return (
      <p data-public-state="loading" className="text-center text-base text-ink/70">
        {t("public.loading")}
      </p>
    );
  }

  if (state.kind === "off" || state.kind === "failed") {
    return (
      <div
        data-public-state={state.kind}
        className="hard-card-sm mx-auto max-w-xl p-6 text-center"
      >
        <p className="text-lg font-bold text-ink">{t("public.failedTitle")}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">{t("public.failedBody")}</p>
        <Link href="/" className="link-underline mt-4 inline-flex text-sm font-semibold text-accent-deep">
          {t("public.whatIs")}
        </Link>
      </div>
    );
  }

  if (state.kind === "missing") {
    return (
      <div
        data-public-state="missing"
        className="hard-card-sm mx-auto max-w-xl p-6 text-center"
      >
        <p className="text-lg font-bold text-ink">{t("public.missingTitle")}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink/70">{t("public.missingBody")}</p>
        <Link href="/" className="link-underline mt-4 inline-flex text-sm font-semibold text-accent-deep">
          {t("public.whatIs")}
        </Link>
      </div>
    );
  }

  const guide = state.guide;
  const languages = availableLanguages(guide);
  const language = languages.find((option) => option.code === languageCode) ?? languages[0];

  return (
    <div data-public-guide={guide.id} className="flex w-full flex-col items-center gap-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/60">{t("public.shared")}</p>
        <h1 lang={language.code} className="mt-2 text-2xl font-bold text-ink sm:text-3xl">
          {textFor(guide.title, language.code)}
        </h1>
      </div>

      <GuideSession
        key={guide.id}
        guide={guide}
        language={language}
        languages={languages}
        onLanguageChange={setLanguageCode}
      />
    </div>
  );
}

