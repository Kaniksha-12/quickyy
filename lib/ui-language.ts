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

  document.documentElement.lang = language === "hi" ? "hi-Latn" : "en";
  window.dispatchEvent(new Event(EVENT));
}

/**
 * The chosen language, read after mount so the server and the first paint
 * agree. The stored choice wins as soon as it is known.
 */
export function useUiLang(): [UiLang, (language: UiLang) => void] {
  const [language, setLanguage] = useState<UiLang>(DEFAULT_UI_LANG);

  useEffect(() => {
    setLanguage(readUiLang());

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
