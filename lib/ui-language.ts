"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_UI_LANG, type UiLang } from "@/lib/ui-copy";

const KEY = "quickyy:ui-language";
const EVENT = "quickyy:ui-language-changed";

function isUiLang(value: string | null): value is UiLang {
  return value === "en" || value === "hi";
}

/** What this browser last chose. English when nothing was chosen yet. */
export function readUiLang(): UiLang {
  if (typeof window === "undefined") return DEFAULT_UI_LANG;

  try {
    const saved = window.localStorage.getItem(KEY);
    return isUiLang(saved) ? saved : DEFAULT_UI_LANG;
  } catch {
    return DEFAULT_UI_LANG;
  }
}

/**
 * The `lang` the page should report. Hinglish is written in Latin letters, so
 * it is tagged hi-Latn rather than hi: a screen reader would otherwise read it
 * with a Devanagari voice and say nothing useful.
 */
export function htmlLang(language: UiLang): string {
  return language === "hi" ? "hi-Latn" : "en";
}

/**
 * Remembers the choice for this browser and tells every listener at once, so
 * the switch, the header and the page all change together.
 */
export function setUiLang(language: UiLang): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(KEY, language);
  } catch {
    // Private mode: the choice lasts for this page only.
  }

  document.documentElement.lang = htmlLang(language);
  window.dispatchEvent(new Event(EVENT));
}

/**
 * The chosen language, read after mount so the server and the first paint
 * agree. The stored choice wins as soon as it is known.
 */
export function useUiLang(): [UiLang, (language: UiLang) => void] {
  const [language, setLanguage] = useState<UiLang>(DEFAULT_UI_LANG);

  useEffect(() => {
    const saved = readUiLang();
    setLanguage(saved);
    // The page is served as English, so a returning Hinglish reader has to be
    // re-tagged here as well; nothing else sets it until the switch is pressed.
    document.documentElement.lang = htmlLang(saved);

    const sync = () => setLanguage(readUiLang());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const choose = useCallback((next: UiLang) => setUiLang(next), []);

  return [language, choose];
}
