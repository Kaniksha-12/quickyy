"use client";

import { useState } from "react";
import GuideSession from "@/components/guide/GuideSession";
import { getLanguage, languagesFor, textFor, type Guide } from "@/lib/guides";

export default function GuideRunner({
  guides,
  initialGuideId,
  initialLanguage,
}: {
  guides: Guide[];
  initialGuideId: string;
  initialLanguage: string;
}) {
  const [guideId, setGuideId] = useState(initialGuideId);
  const [languageCode, setLanguageCode] = useState(initialLanguage);

  const guide = guides.find((candidate) => candidate.id === guideId) ?? guides[0];
  const languages = languagesFor(guide);
  const language =
    languages.find((option) => option.code === languageCode) ??
    getLanguage(guide.languages[0]);

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div
        className="flex w-full max-w-5xl flex-wrap gap-2"
        role="group"
        aria-label="Choose a guide"
      >
        {guides.map((option) => {
          const active = option.id === guide.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setGuideId(option.id)}
              aria-pressed={active}
              className={`min-h-[52px] rounded-full px-5 text-base font-semibold transition-colors ${
                active
                  ? "bg-white/15 text-cream ring-1 ring-clay"
                  : "bg-white/5 text-cream/60 ring-1 ring-white/10 hover:bg-white/10"
              }`}
            >
              {textFor(option.title, language.code)}
            </button>
          );
        })}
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
