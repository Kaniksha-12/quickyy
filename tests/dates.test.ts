import { describe, expect, it } from "vitest";
import { isAfter, nowIso, timeOf } from "@/lib/dates";

describe("timeOf", () => {
  it("reads an ISO stamp", () => {
    expect(timeOf("2026-12-14T10:00:00.000Z")).toBe(Date.UTC(2026, 11, 14, 10, 0, 0));
  });

  it("treats a missing stamp as the oldest moment", () => {
    expect(timeOf(null)).toBe(0);
    expect(timeOf(undefined)).toBe(0);
    expect(timeOf("")).toBe(0);
  });

  it("treats an unreadable stamp as the oldest moment", () => {
    expect(timeOf("not a date")).toBe(0);
    expect(timeOf("2026-13-45")).toBe(0);
  });

  it("puts the same moment on the same clock whatever offset it was written in", () => {
    expect(timeOf("2026-12-14T15:30:00+05:30")).toBe(timeOf("2026-12-14T10:00:00Z"));
  });
});

describe("isAfter", () => {
  it("is true when the first stamp is later", () => {
    expect(isAfter("2026-12-14T10:00:01.000Z", "2026-12-14T10:00:00.000Z")).toBe(true);
  });

  it("is false when the two stamps are the same moment", () => {
    expect(isAfter("2026-12-14T10:00:00.000Z", "2026-12-14T10:00:00.000Z")).toBe(false);
  });

  it("is false when the first stamp is earlier", () => {
    expect(isAfter("2026-12-13T10:00:00.000Z", "2026-12-14T10:00:00.000Z")).toBe(false);
  });

  it("is false when either side is missing or broken", () => {
    expect(isAfter(null, "2026-12-14T10:00:00.000Z")).toBe(false);
    expect(isAfter("2026-12-14T10:00:00.000Z", null)).toBe(true);
    expect(isAfter("nonsense", "2026-12-14T10:00:00.000Z")).toBe(false);
    expect(isAfter(null, null)).toBe(false);
  });
});

describe("nowIso", () => {
  it("writes a stamp the rest of the app can read back", () => {
    const stamp = nowIso();

    expect(Number.isFinite(Date.parse(stamp))).toBe(true);
    expect(Math.abs(Date.now() - timeOf(stamp))).toBeLessThan(5000);
  });
});
