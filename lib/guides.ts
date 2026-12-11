import raw from "@/data/steps.json";

export const LANGUAGES = ["hi", "en"] as const;

export type Language = (typeof LANGUAGES)[number];

export type ScreenId = "amount" | "pin" | "success";

export type LocalisedText = Record<Language, string>;

export type GuideStep = {
  id: string;
  screen: ScreenId;
  /** Value of the data-guide-target attribute on the element this step points at. */
  target: string;
  title: LocalisedText;
  instruction: LocalisedText;
};

export type Guide = {
  id: string;
  title: LocalisedText;
  languages: Language[];
  steps: GuideStep[];
  finish: { title: LocalisedText; instruction: LocalisedText };
};

type GuideFile = {
  defaultGuide: string;
  guides: Guide[];
};

const file = raw as unknown as GuideFile;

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
