/**
 * The one place that knows how a session is proven.
 *
 * The browser keeps its session in local storage, where a server cannot see it,
 * so the same two tokens are copied into cookies: `qy_at` for the access token
 * and `qy_rt` for the refresh token. This file reads those cookies and asks
 * Supabase whether the access token is real. A cookie on its own proves
 * nothing, and nothing here trusts it.
 */

export const ACCESS_COOKIE = "qy_at";
export const REFRESH_COOKIE = "qy_rt";

/** Supabase access tokens last an hour; the mirror follows the same clock. */
export const ACCESS_COOKIE_MAX_AGE = 60 * 60;

/** A refresh token is good for weeks, so the mirror is kept as long. */
export const REFRESH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export type SessionUser = { id: string; email: string | null };

/** False when the cloud is not set up in this build, so no session can exist. */
export function authConfigured(): boolean {
  return url.length > 0 && anonKey.length > 0;
}

/** Supabase's own answer to "whose token is this?". Null means not signed in. */
export async function userForToken(accessToken: string): Promise<SessionUser | null> {
  if (!authConfigured() || !accessToken) return null;

  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    if (!response.ok) return null;

    const user = (await response.json()) as { id?: string; email?: string };
    if (!user?.id) return null;

    return { id: user.id, email: user.email ?? null };
  } catch {
    // The auth server could not be reached. Say "not signed in" rather than
    // letting anyone through on a guess.
    return null;
  }
}

/**
 * Where to go after signing in. Only a path on this site is accepted, so a
 * crafted ?next= cannot send anyone somewhere else.
 */
export function nextPath(): string {
  if (typeof window === "undefined") return "/guide";

  const wanted = new URLSearchParams(window.location.search).get("next") ?? "";
  if (!wanted.startsWith("/") || wanted.startsWith("//")) return "/guide";

  return wanted;
}
