"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GuideSession from "@/components/guide/GuideSession";
import { getDefaultLanguage, getLanguage, languagesFor, textFor, type Guide } from "@/lib/guides";
import { fetchPublishedGuide } from "@/lib/share";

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

  if (state.kind === "loading") {
    return (
      <p data-public-state="loading" className="text-center text-base text-cream/50">
        Guide khul raha hai...
      </p>
    );
  }

  if (state.kind === "off" || state.kind === "failed") {
    return (
      <div
        data-public-state={state.kind}
        className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-6 text-center"
      >
        <p className="text-lg font-semibold text-cream">Yeh link abhi nahi khul paya.</p>
        <p className="mt-2 text-sm text-cream/60">
          Internet check kijiye, ya jisne link bheja hai use dobara bhejne ke liye kahiye.
        </p>
        <Link href="/" className="mt-4 inline-flex text-sm text-clay underline underline-offset-4">
          quickyy kya hai
        </Link>
      </div>
    );
  }

  if (state.kind === "missing") {
    return (
      <div
        data-public-state="missing"
        className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/5 p-6 text-center"
      >
        <p className="text-lg font-semibold text-cream">Is link par koi guide nahi hai.</p>
        <p className="mt-2 text-sm text-cream/60">
          Ho sakta hai link purana ho, ya guide banane wale ne ise band kar diya ho. Jisne bheja tha, use dobara
          poochh lijiye.
        </p>
        <Link href="/" className="mt-4 inline-flex text-sm text-clay underline underline-offset-4">
          quickyy kya hai
        </Link>
      </div>
    );
  }

  const guide = state.guide;
  const languages = languagesFor(guide);
  const language = languages.find((option) => option.code === languageCode) ?? getLanguage(guide.languages[0]);

  return (
    <div data-public-guide={guide.id} className="flex w-full flex-col items-center gap-6">
      <div className="text-center">
        <p className="text-xs uppercase tracking-[0.16em] text-cream/40">Shared guide</p>
        <h1 lang={language.code} className="mt-2 text-2xl font-semibold text-cream sm:text-3xl">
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
