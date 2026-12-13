"use client";

import { UI_LANGUAGES, uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

/**
 * Two buttons, both always visible, so it is obvious what the app is set to
 * and what the other choice is. The choice is remembered in this browser.
 */
export default function LanguageSwitch({ noteKey }: { noteKey?: string }) {
  const [language, choose] = useUiLang();

  return (
    <div className="flex items-center gap-3">
      {noteKey ? (
        <span className="hidden text-sm text-ink/70 sm:inline">{uiText(language, noteKey)}</span>
      ) : null}
      <div
        role="group"
        aria-label={uiText(language, "lang.group")}
        className="inline-flex items-center rounded-full border-2 border-ink bg-paper p-1"
      >
        {UI_LANGUAGES.map((option) => {
          const active = option.code === language;

          return (
            <button
              key={option.code}
              type="button"
              data-language-switch={option.code}
              lang={option.code === "hi" ? "hi-Latn" : "en"}
              onClick={() => choose(option.code)}
              aria-pressed={active}
              className={`min-h-[40px] rounded-full px-3 text-sm font-semibold transition-colors ${
                active ? "bg-ink text-paper" : "text-ink/75 hover:bg-ink/8"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
