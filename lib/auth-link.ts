/**
 * What the mail's link brought back.
 *
 * Supabase can hand the session over in three shapes, and which one arrives
 * depends on the flow the link was made with and on the project's settings:
 *
 * - `#access_token=...` in the hash: the implicit flow. Works on any phone and
 *   any browser, because the tokens are in the link itself.
 * - `?code=...` in the query: the PKCE flow. Only works in the same browser
 *   that asked for the link, because it needs a secret kept there.
 * - `?token_hash=...&type=magiclink`: the same one-time code Supabase puts in
 *   the mail template, exchanged by hand.
 *
 * Reading them in one place keeps every entry point saying the same thing
 * about the same link.
 */

export type AuthLink =
  | { kind: "tokens" }
  | { kind: "code"; code: string }
  | { kind: "token-hash"; tokenHash: string; type: string }
  | { kind: "error"; reason: string }
  | { kind: "none" };

const OTP_TYPES = new Set(["signup", "invite", "magiclink", "recovery", "email_change", "email"]);

export function readAuthLink(url: string): AuthLink {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { kind: "none" };
  }

  const hash = new URLSearchParams(parsed.hash.startsWith("#") ? parsed.hash.slice(1) : parsed.hash);
  const query = parsed.searchParams;

  const reason =
    hash.get("error_description") ??
    hash.get("error") ??
    query.get("error_description") ??
    query.get("error");
  if (reason) return { kind: "error", reason };

  if (hash.get("access_token")) return { kind: "tokens" };

  const code = query.get("code");
  if (code) return { kind: "code", code };

  const tokenHash = query.get("token_hash");
  const type = (query.get("type") ?? "magiclink").toLowerCase();
  if (tokenHash) {
    return { kind: "token-hash", tokenHash, type: OTP_TYPES.has(type) ? type : "magiclink" };
  }

  return { kind: "none" };
}

/** Where to go once the link has been finished. Only a path on this site. */
export function nextFromUrl(url: string, fallback = "/guide"): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return fallback;
  }

  const wanted = parsed.searchParams.get("next") ?? "";
  if (!wanted.startsWith("/") || wanted.startsWith("//")) return fallback;

  return wanted;
}
