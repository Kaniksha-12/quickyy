import { describe, expect, it } from "vitest";
import {
  availableLanguages,
  detailValue,
  getDefaultGuide,
  getDefaultLanguage,
  getGuide,
  getGuides,
  getLanguages,
  languagesFor,
  speechFor,
  textFor,
} from "@/lib/guides";

/** Every sample guide is promised in these six. The README says so too. */
const SIX = ["hi", "en", "mr", "pa", "gu", "bn"];

describe("the sample data", () => {
  const guides = getGuides();

  it("lists the six languages, each with a voice tag", () => {
    expect(getLanguages().map((language) => language.code)).toEqual(SIX);

    for (const language of getLanguages()) {
      expect(language.label.trim().length).toBeGreaterThan(0);
      expect(language.speechLang).toMatch(/^[a-z]{2}-[A-Z]{2}$/);
    }
  });

  it("opens on a default guide that exists", () => {
    expect(getGuide(getDefaultGuide().id)).toBeDefined();
    expect(getDefaultLanguage()).toBe("en");
  });

  it("has a unique id for every guide", () => {
    const ids = guides.map((guide) => guide.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has nine guides", () => {
    expect(guides).toHaveLength(9);
  });

  for (const guide of getGuides()) {
    describe(guide.id, () => {
      it("has a title in all six languages", () => {
        for (const code of SIX) {
          expect((guide.title[code] ?? "").trim().length, `title ${code}`).toBeGreaterThan(0);
        }
      });

      it("has a line in all six languages on every step", () => {
        for (const step of guide.steps) {
          for (const code of SIX) {
            expect(
              (step.instruction[code] ?? "").trim().length,
              `${step.id} in ${code}`,
            ).toBeGreaterThan(0);
          }
        }
      });

      it("has a spoken line that is not empty wherever one is given", () => {
        for (const step of guide.steps) {
          for (const [code, line] of Object.entries(step.spoken ?? {})) {
            expect((line ?? "").trim().length, `${step.id} spoken ${code}`).toBeGreaterThan(0);
          }
        }
      });

      it("has a unique id for every step", () => {
        const ids = guide.steps.map((step) => step.id);
        expect(new Set(ids).size).toBe(ids.length);
      });

      it("has a screenshot on every step", () => {
        for (const step of guide.steps) {
          expect(step.image.trim().length, step.id).toBeGreaterThan(0);
        }
      });

      it("keeps every ring inside the picture", () => {
        for (const step of guide.steps) {
          if (!step.target) continue;

          expect(step.target.x, step.id).toBeGreaterThanOrEqual(0);
          expect(step.target.x, step.id).toBeLessThanOrEqual(100);
          expect(step.target.y, step.id).toBeGreaterThanOrEqual(0);
          expect(step.target.y, step.id).toBeLessThanOrEqual(100);

          if (step.target.radius !== undefined) {
            expect(step.target.radius, step.id).toBeGreaterThan(0);
          }
        }
      });

      it("asks only for a value it can actually supply", () => {
        const saved = new Set((guide.details ?? []).map((detail) => detail.key));

        for (const step of guide.steps) {
          if (step.type !== "type") continue;

          const literal = (step.value ?? "").trim().length > 0;
          expect(literal || saved.has(step.detail ?? ""), step.id).toBe(true);
        }
      });

      it("offers a language button for all six", () => {
        expect(availableLanguages(guide).map((language) => language.code)).toEqual(SIX);
      });
    });
  }
});

describe("textFor", () => {
  it("uses the language it was asked for", () => {
    expect(textFor({ hi: "Hindi line", en: "English line" }, "hi")).toBe("Hindi line");
  });

  it("falls back to English when that language is empty", () => {
    expect(textFor({ hi: "", en: "English line" }, "hi")).toBe("English line");
  });

  it("falls back to whatever is filled in when English is empty too", () => {
    expect(textFor({ hi: "", en: "  ", mr: "Marathi line" }, "pa")).toBe("Marathi line");
  });

  it("returns an empty line rather than a made up one", () => {
    expect(textFor({}, "hi")).toBe("");
  });
});

describe("speechFor", () => {
  it("reads the spoken line when the step has one", () => {
    expect(speechFor({ hi: "Roman line" }, { hi: "देवनागरी पंक्ति" }, "hi")).toBe(
      "देवनागरी पंक्ति",
    );
  });

  it("reads the line on screen when there is no spoken one", () => {
    expect(speechFor({ hi: "Roman line" }, undefined, "hi")).toBe("Roman line");
  });

  it("ignores a blank spoken line", () => {
    expect(speechFor({ hi: "Roman line" }, { hi: "   " }, "hi")).toBe("Roman line");
  });
});

describe("detailValue", () => {
  const guide = getGuide("form-filling");

  it("returns the literal value written into the step", () => {
    if (!guide) throw new Error("form-filling is missing from data/steps.json");

    const step = { ...guide.steps[0], value: "1,250", detail: undefined };
    expect(detailValue(guide, step)).toBe("1,250");
  });

  it("returns the saved detail the step asks for", () => {
    if (!guide) throw new Error("form-filling is missing from data/steps.json");

    const withDetail = { ...guide, details: [{ key: "name", label: "Name", value: " Kaniksha " }] };
    const step = { ...guide.steps[0], type: "type" as const, detail: "name", value: undefined };

    expect(detailValue(withDetail, step)).toBe("Kaniksha");
  });

  it("returns an empty line when the detail was never filled in", () => {
    if (!guide) throw new Error("form-filling is missing from data/steps.json");

    const step = { ...guide.steps[0], type: "type" as const, detail: "address", value: undefined };
    expect(detailValue({ ...guide, details: [] }, step)).toBe("");
  });
});

describe("languagesFor", () => {
  it("returns the languages a guide lists, as full language records", () => {
    const guide = getGuides()[0];
    expect(languagesFor(guide).map((language) => language.code)).toEqual(guide.languages);
  });
});
