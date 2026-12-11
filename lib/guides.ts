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
};

export type LocalisedText = Record<string, string>;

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
  target: StepTarget;
  title: LocalisedText;
  instruction: LocalisedText;
  /**
   * What the voice reads, per language, when the script on screen is not the
   * script the voice needs. Missing means the screen text is spoken as it is.
   */
  spoken?: LocalisedText;
  /** Optional pre-recorded voice per language; replaces the device voice. */
  audio?: Record<string, string>;
};

export type Guide = {
  id: string;
  title: LocalisedText;
  /** Language codes this guide has text for. */
  languages: string[];
  steps: GuideStep[];
  finish: { title: LocalisedText; instruction: LocalisedText; spoken?: LocalisedText };
  /** Where the guide came from: the sample data, or one she made on her own device. */
  source?: "sample" | "local";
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

export function getGuides(): Guide[] {
  return file.guides;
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
