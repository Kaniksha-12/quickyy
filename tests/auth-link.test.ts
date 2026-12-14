import { describe, expect, it } from "vitest";
import { nextFromUrl, readAuthLink } from "@/lib/auth-link";

/**
 * The three shapes a mail link can arrive in, and the path it may carry.
 * These are the cases that decide whether tapping the link signs someone in
 * or drops them back on the form that asked for their email.
 */

describe("what the link brought back", () => {
  it("reads the implicit flow, tokens in the hash", () => {
    const link = readAuthLink(
      "https://quickyy-omega.vercel.app/auth/callback?next=%2Fguide#access_token=abc&refresh_token=def&type=magiclink",
    );

    expect(link).toEqual({ kind: "tokens" });
  });

  it("reads a PKCE code from the query", () => {
    const link = readAuthLink("https://quickyy-omega.vercel.app/auth/callback?code=1f2e3d");

    expect(link).toEqual({ kind: "code", code: "1f2e3d" });
  });

  it("reads the one-time code from the template", () => {
    const link = readAuthLink(
      "https://quickyy-omega.vercel.app/auth/callback?token_hash=xyz&type=magiclink",
    );

    expect(link).toEqual({ kind: "token-hash", tokenHash: "xyz", type: "magiclink" });
  });

  it("falls back to magiclink for a type it does not know", () => {
    const link = readAuthLink("https://quickyy-omega.vercel.app/auth/callback?token_hash=xyz&type=nonsense");

    expect(link).toEqual({ kind: "token-hash", tokenHash: "xyz", type: "magiclink" });
  });

  it("reads a refusal, in the hash or the query", () => {
    expect(
      readAuthLink(
        "https://quickyy-omega.vercel.app/signin#error=access_denied&error_description=Email+link+is+invalid+or+has+expired",
      ),
    ).toEqual({ kind: "error", reason: "Email link is invalid or has expired" });

    expect(readAuthLink("https://quickyy-omega.vercel.app/signin?error=1")).toEqual({
      kind: "error",
      reason: "1",
    });
  });

  it("says none for an ordinary page", () => {
    expect(readAuthLink("https://quickyy-omega.vercel.app/signin")).toEqual({ kind: "none" });
    expect(readAuthLink("not a url")).toEqual({ kind: "none" });
  });
});

describe("where the link is allowed to send someone", () => {
  it("keeps a path on this site", () => {
    expect(nextFromUrl("https://quickyy.test/auth/callback?next=%2Fg%2Fabc123")).toBe("/g/abc123");
  });

  it("falls back to the guides for anything else", () => {
    expect(nextFromUrl("https://quickyy.test/auth/callback")).toBe("/guide");
    expect(nextFromUrl("https://quickyy.test/auth/callback?next=https%3A%2F%2Fevil.test")).toBe("/guide");
    expect(nextFromUrl("https://quickyy.test/auth/callback?next=%2F%2Fevil.test")).toBe("/guide");
  });
});
