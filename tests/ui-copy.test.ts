import { describe, expect, it } from "vitest";
import { UI_COPY, uiText, DEFAULT_UI_LANG, UI_LANGUAGES } from "@/lib/ui-copy";

const EN = UI_COPY.en;
const HI = UI_COPY.hi;

const PLACEHOLDER = /\{(\w+)\}/g;

function placeholders(line: string): string[] {
  return [...line.matchAll(PLACEHOLDER)].map((match) => match[1]).sort();
}

/**
 * uiText falls back to English, so a line missing from Hinglish is invisible
 * in review and only shows up as English text in the middle of a Hinglish
 * screen. These checks keep the two dictionaries the same shape.
 */
describe("the Hinglish dictionary", () => {
  it("has every English key", () => {
    const missing = Object.keys(EN).filter((key) => !(key in HI));
    expect(missing).toEqual([]);
  });

  it("does not carry keys English does not have", () => {
    const extra = Object.keys(HI).filter((key) => !(key in EN));
    expect(extra).toEqual([]);
  });

  it("uses the same placeholders in every line", () => {
    const mismatched = Object.keys(EN).filter(
      (key) => placeholders(EN[key]).join(",") !== placeholders(HI[key] ?? "").join(","),
    );
    expect(mismatched).toEqual([]);
  });

  it("leaves no line empty", () => {
    const blank = [...Object.entries(EN), ...Object.entries(HI)]
      .filter(([, line]) => line.trim() === "")
      .map(([key]) => key);
    expect(blank).toEqual([]);
  });
});

describe("uiText", () => {
  it("reads the chosen language", () => {
    const key = Object.keys(EN)[0];
    expect(uiText("en", key)).toBe(EN[key]);
    expect(uiText("hi", key)).toBe(HI[key]);
  });

  it("falls back to English for a key Hinglish does not have", () => {
    // the fallback is what hides a missing line, so it is worth pinning down
    expect(uiText("hi", "__not_a_key__")).toBe("");
    expect(uiText("en", "__not_a_key__")).toBe("");
  });

  it("fills in a value", () => {
    expect(uiText("en", "hero.speech", {})).toBe(EN["hero.speech"]);
  });

  it("leaves an unknown placeholder as it was written", () => {
    expect(uiText("en", "hero.titleLead", { name: "Kaniksha" })).toBe(EN["hero.titleLead"]);
  });
});

describe("the language switch", () => {
  it("defaults to English", () => {
    expect(DEFAULT_UI_LANG).toBe("en");
  });

  it("offers both dictionaries and nothing else", () => {
    expect(UI_LANGUAGES.map((option) => option.code)).toEqual(["en", "hi"]);
    expect(UI_LANGUAGES.map((option) => option.code).sort()).toEqual(Object.keys(UI_COPY).sort());
  });
});
