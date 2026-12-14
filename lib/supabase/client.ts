import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import {
  ACCESS_COOKIE,
  ACCESS_COOKIE_MAX_AGE,
  REFRESH_COOKIE,
  REFRESH_COOKIE_MAX_AGE,
} from "@/lib/auth";

/**
 * Cloud sync is optional. With no env vars the app is exactly what it is today:
 * every guide on the device, nothing leaving it.
 */
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export const SYNC_CONFIGURED = url.length > 0 && anonKey.length > 0;

let client: SupabaseClient | null = null;

/**
 * A server cannot read local storage, so the session's two tokens are copied
 * into cookies every time they change. The server only reads them, and it
 * still asks Supabase whether the access token is real, so the cookie on its
 * own opens nothing.
 */
export function mirrorSession(session: Session | null): void {
  if (typeof document === "undefined") return;

  const secure = window.location.protocol === "https:" ? "; Secure" : "";

  if (!session) {
    document.cookie = `${ACCESS_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    document.cookie = `${REFRESH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    return;
  }

  document.cookie = `${ACCESS_COOKIE}=${session.access_token}; Path=/; Max-Age=${ACCESS_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;

  if (session.refresh_token) {
    document.cookie = `${REFRESH_COOKIE}=${session.refresh_token}; Path=/; Max-Age=${REFRESH_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  }
}

/** The one client, made on first use. Null when sync is not set up. */
export function supabase(): SupabaseClient | null {
  if (!SYNC_CONFIGURED) return null;

  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // The implicit flow, on purpose. A PKCE link only works in the browser
        // that asked for it, because it needs a secret kept there, and a mail
        // is usually opened somewhere else: the Gmail app's own browser, or the
        // phone rather than the laptop. Implicit puts the session in the link
        // itself, so tapping it signs in wherever it is tapped.
        flowType: "implicit",
      },
    });

    // A new session, a refreshed token and a sign-out all land here, which is
    // what keeps the server's copy in step with this one.
    client.auth.onAuthStateChange((_event, session) => mirrorSession(session));
    void client.auth.getSession().then(({ data }) => mirrorSession(data.session));
  }

  return client;
}
