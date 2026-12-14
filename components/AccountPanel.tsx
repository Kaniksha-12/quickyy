"use client";

import { useEffect, useState } from "react";
import AccountCard, { type AccountState } from "@/components/AccountCard";
import { SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";
import { signOutNow } from "@/lib/sync";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

/**
 * The one screen that knows about the session: the email it is signed in with,
 * and the button that ends it. Signing out sends the phone to the sign-in
 * screen, so there is nothing left to show here.
 */
export default function AccountPanel() {
  const [language] = useUiLang();
  const [state, setState] = useState<AccountState>(SYNC_CONFIGURED ? "checking" : "off");
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase();
    if (!client) {
      setState("off");
      return;
    }

    let alive = true;

    function apply(session: { user?: { email?: string | null } } | null): void {
      setEmail(session?.user?.email ?? null);
      setState(session ? "signed-in" : "signed-out");
    }

    client.auth.getSession().then(({ data }) => {
      if (alive) apply(data.session);
    });

    const { data: subscription } = client.auth.onAuthStateChange((_event, session) => {
      if (alive) apply(session);
    });

    return () => {
      alive = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  async function leave() {
    setBusy(true);
    setNote(null);

    try {
      await signOutNow();
    } catch {
      setNote(uiText(language, "account.failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccountCard
      language={language}
      state={state}
      email={email}
      busy={busy}
      note={note}
      onSignOut={() => void leave()}
    />
  );
}
