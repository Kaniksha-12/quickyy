"use client";

import { useEffect } from "react";
import type { Session } from "@supabase/supabase-js";
import { mirrorSession, supabase } from "@/lib/supabase/client";

/**
 * A magic link can land on any page: Supabase sends people to the site's own
 * address when the exact path is not on its redirect allow list. This finishes
 * that sign-in wherever it landed and then moves on, so nobody is left on a
 * page that still thinks they are signed out.
 */
export default function SignInFinisher() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("code") && !params.has("token_hash")) return;

    const client = supabase();
    if (!client) return;

    const wanted = params.get("next") ?? "";
    const target =
      wanted.startsWith("/") && !wanted.startsWith("//") ? wanted : window.location.pathname;

    let done = false;

    function go(session: Session | null) {
      if (done || !session) return;

      done = true;
      mirrorSession(session);
      window.location.replace(target);
    }

    client.auth.getSession().then(({ data }) => go(data.session));

    const { data: subscription } = client.auth.onAuthStateChange((_event, session) =>
      go(session),
    );

    return () => subscription.subscription.unsubscribe();
  }, []);

  return null;
}
