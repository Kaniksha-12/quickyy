"use client";

import { useEffect, useState } from "react";
import { helpErrorLine, helpLabels } from "@/lib/help-message";
import type { Guide } from "@/lib/guides";
import { isPublished } from "@/lib/share";
import { SYNC_CONFIGURED, supabase } from "@/lib/supabase/client";

/**
 * The "Main atak gayi" button. It asks before it does anything, then has the
 * server mail this person the step they are on and the guide's link. The
 * address is the one they signed in with, so nobody has to type it, and the
 * screen only says the mail went once the server says it did.
 */
export default function HelpRequest({
  guide,
  guideTitle,
  stepTitle,
  stepNumber,
  languageCode,
}: {
  guide: Guide;
  guideTitle: string;
  stepTitle: string;
  stepNumber: number;
  languageCode: string;
}) {
  const labels = helpLabels(languageCode);

  const [email, setEmail] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"idle" | "sent" | "failed">("idle");
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase();
    if (!client) return;

    let alive = true;
    client.auth.getSession().then(({ data }) => {
      if (alive) setEmail(data.session?.user.email ?? null);
    });

    return () => {
      alive = false;
    };
  }, []);

  async function send() {
    setAsking(false);
    setBusy(true);
    setNote(null);

    // The link only goes in the mail when the guide is actually shared, because
    // a link nobody can open is worse than no link.
    let sharePath: string | undefined;
    if (SYNC_CONFIGURED) {
      try {
        if (await isPublished(guide.id)) sharePath = `/g/${guide.id}`;
      } catch {
        // No session or no cloud: the mail still goes, without a link.
      }
    }

    try {
      const response = await fetch("/api/help", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guideTitle,
          stepNumber,
          stepTitle,
          language: languageCode,
          sharePath,
        }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        setNote(helpErrorLine(body.error ?? "", labels));
        setStatus("failed");
        return;
      }

      setStatus("sent");
    } catch {
      setNote(labels.failed);
      setStatus("failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4">
      {status === "idle" ? (
        <button
          type="button"
          data-stuck-button
          onClick={() => setAsking(true)}
          disabled={busy}
          className="min-h-[64px] w-full rounded-2xl bg-paper-2 text-lg font-semibold text-ink border-2 border-ink/70 transition-colors hover:bg-ink/8 disabled:opacity-60"
        >
          {busy ? "..." : labels.button}
        </button>
      ) : null}

      {asking ? (
        <div
          data-stuck-ask
          className="rounded-2xl border border-accent/45 bg-accent/8 px-4 py-4"
        >
          <p className="text-lg leading-relaxed text-ink">
            {email ? labels.ask(email) : labels.noEmail}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              data-stuck-confirm
              onClick={() => void send()}
              disabled={!email}
              className="min-h-[64px] flex-1 rounded-2xl bg-accent text-lg font-semibold text-paper transition-colors hover:bg-accent-deep disabled:opacity-60"
            >
              {labels.confirm}
            </button>
            <button
              type="button"
              data-stuck-cancel
              onClick={() => setAsking(false)}
              className="min-h-[64px] flex-1 rounded-2xl bg-paper-2 text-lg font-semibold text-ink border-2 border-ink/70 transition-colors hover:bg-ink/8"
            >
              {labels.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {status === "sent" ? (
        <div
          data-stuck-sent
          className="rounded-2xl border-2 border-ink/20 bg-paper-2 px-4 py-4"
        >
          <p className="text-lg leading-relaxed text-ink">{labels.sent(email ?? "")}</p>
          <p className="mt-2 text-sm text-ink/65">{labels.deviceOnly}</p>
        </div>
      ) : null}

      {status === "failed" ? (
        <div
          data-stuck-failed
          className="rounded-2xl border-2 border-ink/20 bg-paper-2 px-4 py-4"
        >
          <p className="text-lg leading-relaxed text-ink">{note ?? labels.failed}</p>
          <button
            type="button"
            data-stuck-retry
            onClick={() => {
              setStatus("idle");
              setNote(null);
            }}
            className="mt-3 min-h-[56px] rounded-xl bg-paper px-5 text-base font-semibold text-ink border-2 border-ink/70"
          >
            {labels.button}
          </button>
        </div>
      ) : null}
    </div>
  );
}
