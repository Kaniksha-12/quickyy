import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cloud sync is optional. With no env vars the app is exactly what it is today:
 * every guide on the device, nothing leaving it.
 */
const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export const SYNC_CONFIGURED = url.length > 0 && anonKey.length > 0;

let client: SupabaseClient | null = null;

/** The one client, made on first use. Null when sync is not set up. */
export function supabase(): SupabaseClient | null {
  if (!SYNC_CONFIGURED) return null;

  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
      },
    });
  }

  return client;
}
