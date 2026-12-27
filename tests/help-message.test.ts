import { describe, expect, it } from "vitest";
import { helpErrorLine, helpLabels, toWhatsAppNumber } from "@/lib/help-message";

/**
 * The editor uses this to tell a helper number it can use from one it cannot,
 * so a wrong answer here sends a guide to nobody. The accepted shapes are the
 * ones people actually type: with a country code, with a leading zero, or bare.
 */
describe("toWhatsAppNumber", () => {
  it("turns a bare Indian mobile into 91 and ten digits", () => {
    expect(toWhatsAppNumber("9876543210")).toBe("919876543210");
  });

  it("drops spaces, dashes and brackets", () => {
    expect(toWhatsAppNumber("+91 98765 43210")).toBe("919876543210");
    expect(toWhatsAppNumber("98765-43210")).toBe("919876543210");
    expect(toWhatsAppNumber("(98765) 43210")).toBe("919876543210");
  });

  it("accepts a number written with a leading zero", () => {
    expect(toWhatsAppNumber("09876543210")).toBe("919876543210");
  });

  it("keeps a country code that is already there", () => {
    expect(toWhatsAppNumber("919876543210")).toBe("919876543210");
  });

  it("refuses a number that cannot be an Indian mobile", () => {
    // ten digits starting 1-5 are landlines, not mobiles
    expect(toWhatsAppNumber("1234567890")).toBeNull();
    expect(toWhatsAppNumber("5876543210")).toBeNull();
  });

  it("refuses a number of the wrong length", () => {
    expect(toWhatsAppNumber("987654321")).toBeNull();
    expect(toWhatsAppNumber("98765432101")).toBeNull();
    expect(toWhatsAppNumber("+1 415 555 2671")).toBeNull();
  });

  it("treats an empty field as no number", () => {
    expect(toWhatsAppNumber("")).toBeNull();
    expect(toWhatsAppNumber(undefined)).toBeNull();
    expect(toWhatsAppNumber("   ")).toBeNull();
    expect(toWhatsAppNumber("not a number")).toBeNull();
  });
});

describe("the help labels", () => {
  it("has both languages and falls back to English", () => {
    expect(helpLabels("hi").button).not.toBe(helpLabels("en").button);
    expect(helpLabels("ta")).toEqual(helpLabels("en"));
  });

  it("puts the address in the line it is given", () => {
    const labels = helpLabels("en");
    expect(labels.sent("me@example.com")).toContain("me@example.com");
    expect(labels.ask("me@example.com")).toContain("me@example.com");
  });

  it("has its own line for an account with no address", () => {
    const labels = helpLabels("en");
    expect(helpErrorLine("no-email", labels)).toBe(labels.noEmail);
  });

  it("falls back to the generic failure line for anything else", () => {
    const labels = helpLabels("hi");
    for (const code of ["", "timeout", "unreachable", "key-refused", "send-failed"]) {
      expect(helpErrorLine(code, labels), code).toBe(labels.failed);
    }
  });
});
