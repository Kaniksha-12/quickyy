"use client";

import { useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import { nextFromUrl, readAuthLink } from "@/lib/auth-link";
import { mirrorSession, supabase } from "@/lib/supabase/client";

/**
 * A link from the mail can land on any page: Supabase sends people to the
 * project's Site URL when the exact path is not on its redirect allow list.
 * This finishes that sign-in wherever it landed and then moves on, so nobody
 * is left on a page that still thinks they are signed out.
 *
 * It handles all three shapes a link can arrive in, and says so when the link
 * is stale instead of quietly showing a sign-in screen again.
 */
export default function SignInFinisher() {
  useEffect(() => {
    const link = readAuthLink(window.location.href);
    if (link.kind === "none") return;

    const client = supabase();
    if (!client) return;

    const target = nextFromUrl(window.location.href, window.location.pathname);

    if (link.kind === "error") {
      window.location.replace(`/signin?error=1&next=${encodeURIComponent(target)}`);
      return;
    }

    let done = false;

    function go(session: Session | null) {
      if (done || !session) return;

      done = true;
      mirrorSession(session);
      window.location.replace(target);
    }

    // The one-time code from the template, exchanged by hand.
    if (link.kind === "token-hash") {
      client.auth
        .verifyOtp({
          token_hash: link.tokenHash,
          type: link.type as "magiclink" | "signup" | "invite" | "recovery" | "email_change" | "email",
        })
        .then(({ data, error }) => {
          if (error || !data.session) {
            window.location.replace(`/signin?error=1&next=${encodeURIComponent(target)}`);
            return;
          }
          go(data.session);
        });
      return;
    }

    // A PKCE code, exchanged by hand so a slow client cannot lose the race.
    if (link.kind === "code") {
      client.auth.exchangeCodeForSession(link.code).then(({ data, error }) => {
        if (error || !data.session) {
          window.location.replace(`/signin?error=1&next=${encodeURIComponent(target)}`);
          return;
        }
        go(data.session);
      });
      return;
    }

    // The implicit flow: the client reads the hash itself. Listen for it and
    // also ask once, because the answer can arrive before or after this runs.
    client.auth.getSession().then(({ data }) => go(data.session));

    const { data: subscription } = client.auth.onAuthStateChange((_event, session) =>
      go(session),
    );

    return () => subscription.subscription.unsubscribe();
  }, []);

  return null;
}
