import { describe, expect, it } from "vitest";
import { htmlLang } from "@/lib/ui-language";

/**
 * The page is served as English and the switch re-tags it when pressed, so the
 * tag has to come from one place: a returning Hinglish reader is tagged on
 * mount from the same helper.
 */
describe("htmlLang", () => {
  it("tags Hinglish as hi-Latn, not hi", () => {
    // hi would make a screen reader read Roman letters with a Devanagari voice
    expect(htmlLang("hi")).toBe("hi-Latn");
  });

  it("tags English as en", () => {
    expect(htmlLang("en")).toBe("en");
  });
});
