import raw from "@/data/steps.json";

/** A language the guide can be shown and spoken in. All of it comes from data. */
export type Language = {
  code: string;
  /** Shown on the language button. */
  label: string;
  /** BCP 47 tag handed to the browser's speech engine. */
  speechLang: string;
  /** Said plainly when the device has no voice for this language. */
  voiceMissing: string;
  /** The same line in the script the voice reads, when it is written differently. */
  voiceMissingSpoken?: string;
  /**
   * True when the words on screen are written in a different script than the
   * one the voice reads, so a step carries a spoken line of its own.
   */
  needsSpokenText?: boolean;
  /** Shown on a type step: copy the value and paste it, do not type it. */
  pasteHint?: string;
  /** Shown after the copy button actually put the value on the clipboard. */
  pasteCopied?: string;
  /** Shown when the clipboard was unavailable and the value was selected instead. */
  pasteSelected?: string;
};

export type LocalisedText = Record<string, string>;

/** A tap step rings a spot. A type step asks for a value to be pasted in. */
export type StepType = "tap" | "type";

/** One thing the person setting the guide up types once, for reuse in steps. */
export type GuideDetail = {
  key: string;
  label: string;
  value: string;
};

/** Where the step points on its screenshot, as a percentage of the image. */
export type StepTarget = {
  /** Distance from the left edge, in percent of the image width. */
  x: number;
  /** Distance from the top edge, in percent of the image height. */
  y: number;
  /** Ring radius, in percent of the image width. Defaults to DEFAULT_RADIUS. */
  radius?: number;
};

export type GuideStep = {
  id: string;
  /** Screenshot shown inside the phone, served from /public. */
  image: string;
  /**
   * Where the ring goes. Absent means nobody marked a spot yet, and then no
   * ring is drawn: a ring in the wrong place is worse than no ring.
   */
  target?: StepTarget;
  title: LocalisedText;
  instruction: LocalisedText;
  /**
   * What the voice reads, per language, when the script on screen is not the
   * script the voice needs. Missing means the screen text is spoken as it is.
   */
  spoken?: LocalisedText;
  /** Optional pre-recorded voice per language; replaces the device voice. */
  audio?: Record<string, string>;
  /** "tap" (the default) or "type", where the person pastes a saved value. */
  type?: StepType;
  /** Which saved detail a type step asks for. */
  detail?: string;
  /** Literal text a type step asks for, when it is not one of the saved details. */
  value?: string;
};

export type Guide = {
  id: string;
  title: LocalisedText;
  /** Language codes this guide has text for. */
  languages: string[];
  steps: GuideStep[];
  finish: { title: LocalisedText; instruction: LocalisedText; spoken?: LocalisedText };
  /**
   * The screen that stands for the whole guide, used as its card picture. The
   * first screen is usually the phone's home screen, which says nothing about
   * the task, so a guide can point at a later one instead.
   */
  thumb?: string;
  /** Where the guide came from: the sample data, or one she made on her own device. */
  source?: "sample" | "local";
  /** Values typed in once and reused by type steps. Stays on the device. */
  details?: GuideDetail[];
};

type GuideFile = {
  defaultLanguage: string;
  languages: Language[];
  defaultGuide: string;
  guides: Guide[];
};

export const DEFAULT_RADIUS = 18;

const file = raw as unknown as GuideFile;

export function getLanguages(): Language[] {
  return file.languages;
}

export function getLanguage(code: string): Language {
  const language = file.languages.find((candidate) => candidate.code === code);

  if (!language) {
    throw new Error(`data/steps.json has no language "${code}"`);
  }

  return language;
}

export function getDefaultLanguage(): string {
  return file.defaultLanguage;
}

/** The languages one guide can be shown in, in the order the data lists them. */
export function languagesFor(guide: Guide): Language[] {
  return guide.languages.map(getLanguage);
}

/**
 * The languages this guide actually has lines for. A language button that
 * leads to a step with no words of its own is worse than no button, so a
 * language only counts when the title and every step have a line in it.
 */
export function availableLanguages(guide: Guide): Language[] {
  const filled = (code: string): boolean =>
    (guide.title[code] ?? "").trim().length > 0 &&
    guide.steps.every((step) => (step.instruction[code] ?? "").trim().length > 0);

  const codes = guide.languages.filter(filled);
  const usable = codes.length > 0 ? codes : guide.languages.slice(0, 1);

  return usable.map(getLanguage);
}

export function getGuides(): Guide[] {
  return file.guides;
}

/** The picture that stands for a guide: its chosen screen, else its first one. */
export function thumbFor(guide: Guide): string {
  const chosen = guide.thumb?.trim();
  if (chosen) return chosen;

  return guide.steps[0]?.image ?? "";
}

export function getGuide(id: string): Guide | undefined {
  return file.guides.find((guide) => guide.id === id);
}

export function getDefaultGuide(): Guide {
  const guide = getGuide(file.defaultGuide) ?? file.guides[0];

  if (!guide) {
    throw new Error("data/steps.json does not contain any guides");
  }

  return guide;
}

/** The value a type step asks the person to paste. */
export function detailValue(guide: Guide, step: GuideStep): string {
  const literal = step.value?.trim();
  if (literal) return literal;

  const saved = guide.details?.find((detail) => detail.key === step.detail);
  return saved?.value.trim() ?? "";
}

/** One of the type-step lines, in the chosen language, falling back to English. */
export function hintFor(
  language: Language,
  kind: "paste" | "copied" | "selected",
): string {
  const field = kind === "paste" ? "pasteHint" : kind === "copied" ? "pasteCopied" : "pasteSelected";
  const own = language[field];
  if (own && own.trim()) return own;

  const english = getLanguages().find((candidate) => candidate.code === "en");
  return english?.[field] ?? "";
}

/**
 * The words the voice reads: the step's own spoken line when it has one, and
 * the words on screen when it does not.
 */
export function speechFor(
  shown: LocalisedText,
  spoken: LocalisedText | undefined,
  language: string,
): string {
  const own = spoken?.[language];
  if (own && own.trim().length > 0) return own;

  return textFor(shown, language);
}

/**
 * Text for a language. A half-filled guide never shows a blank step, so an
 * empty line falls back to English, then to whatever language was filled in.
 */
export function textFor(text: LocalisedText, language: string): string {
  const exact = text[language];
  if (exact && exact.trim().length > 0) return exact;

  const english = text.en;
  if (english && english.trim().length > 0) return english;

  const any = Object.values(text).find((value) => value && value.trim().length > 0);
  return any ?? "";
}
