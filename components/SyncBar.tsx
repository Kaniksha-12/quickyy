"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";
import { SYNCED_EVENT, signInWithEmail, signOutNow, syncNow } from "@/lib/sync";

/**
 * One plain line about the cloud, and the magic-link sign-in under it.
 * Nothing here is needed to use the app: with no session every guide stays
 * on this device exactly as before.
 */
export default function SyncBar() {
  const [email, setEmail] = useState("");
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const ranOnLoad = useRef(false);

  const run = useCallback(async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);

    try {
      const outcome = await syncNow();
      setNote(outcome.message);
      if (outcome.pulled > 0) window.dispatchEvent(new Event(SYNCED_EVENT));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const client = supabase();
    if (!client) return;

    let alive = true;

    function syncOnce() {
      if (ranOnLoad.current) return;
      ranOnLoad.current = true;
      void run();
    }

    client.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSignedIn(data.session?.user.email ?? null);
      if (data.session) syncOnce();
    });

    const { data: subscription } = client.auth.onAuthStateChange((_event, session) => {
      setSignedIn(session?.user.email ?? null);
      if (session) syncOnce();
    });

    return () => {
      alive = false;
      subscription.subscription.unsubscribe();
    };
  }, [run]);

  if (!SYNC_CONFIGURED) {
    return (
      <div
        data-sync-bar
        data-sync-state="off"
        className="mx-auto mb-6 flex w-full max-w-3xl flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-white/5 px-4 py-3 text-sm text-cream/60 ring-1 ring-white/10"
      >
        <span className="font-semibold text-cream/75">Sync band hai.</span>
        <span>Har guide sirf is device par rehta hai.</span>
      </div>
    );
  }

  async function sendLink() {
    const address = email.trim();
    if (!address) {
      setNote("Pehle email likhiye.");
      return;
    }

    setBusy(true);
    try {
      setNote(await signInWithEmail(address));
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Link nahi gaya.");
    } finally {
      setBusy(false);
    }
  }

  async function leave() {
    setBusy(true);
    try {
      await signOutNow();
      setNote("Sign out ho gaya. Guides is device par hain.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      data-sync-bar
      data-sync-state={signedIn ? "signed-in" : "signed-out"}
      className="mx-auto mb-6 flex w-full max-w-3xl flex-col gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm text-cream/60 ring-1 ring-white/10"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {signedIn ? (
          <>
            <span className="font-semibold text-cream/80">Sync chalu.</span>
            <span data-sync-email className="text-cream/50">
              {signedIn}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => void run()}
                disabled={busy}
                className="min-h-[40px] rounded-full bg-white/10 px-4 text-sm font-semibold text-cream ring-1 ring-white/15 transition-colors hover:bg-white/20 disabled:opacity-50"
              >
                {busy ? "Sync ho raha hai" : "Abhi sync karo"}
              </button>
              <button
                type="button"
                onClick={() => void leave()}
                disabled={busy}
                className="min-h-[40px] rounded-full px-3 text-sm text-cream/50 transition-colors hover:text-cream disabled:opacity-50"
              >
                Sign out
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="font-semibold text-cream/80">Sync band hai.</span>
            <span>Guides is device par hain. Email daaliye to doosre device par bhi milenge.</span>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="aapka email"
                aria-label="Email for the sign-in link"
                className="min-h-[40px] w-56 rounded-full bg-black/25 px-4 text-sm text-cream placeholder:text-cream/30 ring-1 ring-white/15 focus:outline-none focus:ring-white/35"
              />
              <button
                type="button"
                onClick={() => void sendLink()}
                disabled={busy}
                className="min-h-[40px] rounded-full bg-clay px-4 text-sm font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep disabled:opacity-50"
              >
                {busy ? "Bhej raha hoon" : "Link bhejo"}
              </button>
            </div>
          </>
        )}
      </div>

      {note ? (
        <p data-sync-note className="text-cream/45">
          {note}
        </p>
      ) : null}
    </div>
  );
}
