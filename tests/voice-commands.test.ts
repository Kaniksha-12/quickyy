import { describe, expect, it } from "vitest";
import { VOICE_COMMANDS, matchVoiceCommand, voiceHelp, voiceLabels } from "@/lib/voice-commands";

/**
 * A phone's speech engine rarely hands back the phrase that was spoken, so the
 * matcher is tolerant on purpose. These pin down how tolerant: the words the
 * screen offers, the slips it forgives, and the sentences it must ignore.
 */
describe("matchVoiceCommand", () => {
  it("matches every word the screen offers", () => {
    for (const spec of VOICE_COMMANDS) {
      for (const word of spec.words) {
        expect(matchVoiceCommand(word), word).toBe(spec.command);
      }
    }
  });

  it("ignores case, punctuation and extra spaces", () => {
    expect(matchVoiceCommand("  AAGE!!  ")).toBe("next");
    expect(matchVoiceCommand("Phir Se Bolo.")).toBe("repeat");
    expect(matchVoiceCommand("Ruko...")).toBe("stop");
  });

  it("hears a command inside a longer sentence", () => {
    expect(matchVoiceCommand("please aage")).toBe("next");
    expect(matchVoiceCommand("aage bolo")).toBe("next");
    expect(matchVoiceCommand("ab peeche chalo")).toBe("back");
    expect(matchVoiceCommand("madam, madad karo")).toBe("help");
  });

  it("forgives one wrong letter in a one-word command", () => {
    expect(matchVoiceCommand("aagay")).toBe("next");
    expect(matchVoiceCommand("pechhe")).toBe("back");
    expect(matchVoiceCommand("madat")).toBe("help");
    expect(matchVoiceCommand("repet")).toBe("repeat");
  });

  it("does not let a longer word carry a command", () => {
    // "next" must not fire on "nextweek", or any word that starts with it
    expect(matchVoiceCommand("nextweek")).toBeNull();
    expect(matchVoiceCommand("stopwatch")).toBeNull();
    expect(matchVoiceCommand("backup")).toBeNull();
  });

  it("ignores speech that is not a command", () => {
    expect(matchVoiceCommand("mera naam Kaniksha hai")).toBeNull();
    expect(matchVoiceCommand("what is the weather today")).toBeNull();
    expect(matchVoiceCommand("kitna paisa hai")).toBeNull();
  });

  it("treats nothing heard as no command", () => {
    expect(matchVoiceCommand("")).toBeNull();
    expect(matchVoiceCommand("   ")).toBeNull();
    expect(matchVoiceCommand("?!.")).toBeNull();
  });

  it("keeps one phrase per command", () => {
    const seen = VOICE_COMMANDS.map((spec) => spec.command);
    expect(new Set(seen).size).toBe(seen.length);
  });
});

describe("the words shown for voice", () => {
  it("has a line for both languages and falls back to English", () => {
    for (const language of ["en", "hi"]) {
      expect(voiceHelp(language).display.length).toBeGreaterThan(0);
      expect(voiceLabels(language).turnOn.length).toBeGreaterThan(0);
    }
    expect(voiceHelp("mr")).toEqual(voiceHelp("en"));
    expect(voiceLabels("mr")).toEqual(voiceLabels("en"));
  });

  it("fills every label", () => {
    for (const language of ["en", "hi"]) {
      const labels = voiceLabels(language);
      const blanks = Object.entries(labels).filter(([, line]) => line.trim() === "");
      expect(blanks, language).toEqual([]);
    }
  });
});
