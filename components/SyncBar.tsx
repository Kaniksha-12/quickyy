"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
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
        className="mx-auto mb-6 flex w-full max-w-3xl flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border-2 border-ink/20 bg-paper-2 px-4 py-3 text-sm text-ink/75"
      >
        <span className="font-bold text-ink/85">Sync is off.</span>
        <span>Every guide stays on this device.</span>
      </div>
    );
  }

  async function sendLink() {
    const address = email.trim();
    if (!address) {
      setNote("Type your email first.");
      return;
    }

    setBusy(true);
    try {
      setNote(await signInWithEmail(address));
    } catch (error) {
      setNote(error instanceof Error ? error.message : "The link did not go.");
    } finally {
      setBusy(false);
    }
  }

  async function leave() {
    setBusy(true);
    try {
      await signOutNow();
      setNote("Signed out. Guides are on this device.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      data-sync-bar
      data-sync-state={signedIn ? "signed-in" : "signed-out"}
      className="mx-auto mb-6 flex w-full max-w-3xl flex-col gap-2 rounded-2xl border-2 border-ink/20 bg-paper-2 px-4 py-3 text-sm text-ink/75"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {signedIn ? (
          <>
            <span className="font-bold text-ink/85">Sync is on.</span>
            <span data-sync-email className="text-ink/65">
              {signedIn}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/account"
                className="link-underline min-h-[40px] px-3 text-sm font-medium text-ink/70"
              >
                Account
              </Link>
              <button
                type="button"
                onClick={() => void run()}
                disabled={busy}
                className="btn btn-quiet min-h-[40px] px-4 text-sm disabled:opacity-60"
              >
                {busy ? "Syncing" : "Sync now"}
              </button>
              <button
                type="button"
                onClick={() => void leave()}
                disabled={busy}
                className="link-underline min-h-[40px] px-3 text-sm font-medium text-ink/70 disabled:opacity-60"
              >
                Sign out
              </button>
            </div>
          </>
        ) : (
          <>
            <span className="font-bold text-ink/85">Sync is off.</span>
            <span>Guides are on this device. Add your email to get them on another device too.</span>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="your email"
                aria-label="Email for the sign-in link"
                className="min-h-[40px] w-56 rounded-full border-2 border-ink/25 bg-paper px-4 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus-visible:border-accent"
              />
              <button
                type="button"
                onClick={() => void sendLink()}
                disabled={busy}
                className="btn btn-primary min-h-[40px] px-4 text-sm disabled:opacity-60"
              >
                {busy ? "Sending" : "Send link"}
              </button>
            </div>
          </>
        )}
      </div>

      {note ? (
        <p data-sync-note className="text-ink/65">
          {note}
        </p>
      ) : null}
    </div>
  );
}

