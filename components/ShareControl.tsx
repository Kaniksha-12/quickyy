"use client";

import { useEffect, useState } from "react";
import { isPublished, publishGuide, unpublishGuide } from "@/lib/share";

/**
 * Share opens a guide to anyone with the link; Unpublish closes it again.
 * The link is shown on the page as well as copied, so it can always be
 * read out or typed by hand.
 */
export default function ShareControl({ id }: { id: string }) {
  const [published, setPublished] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;

    isPublished(id).then((value) => {
      if (alive) setPublished(value);
    });

    return () => {
      alive = false;
    };
  }, [id]);

  async function share() {
    setBusy(true);
    setNote(null);

    try {
      const link = await publishGuide(id);
      setUrl(link);
      setPublished(true);

      try {
        await navigator.clipboard.writeText(link);
        setNote("Link taiyaar hai aur copy ho gaya. Jise bhejna hai, use bhej dijiye.");
      } catch {
        setNote("Link taiyaar hai. Neeche se copy kar lijiye.");
      }
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Share nahi hua.");
    } finally {
      setBusy(false);
    }
  }

  async function stop() {
    setBusy(true);
    setNote(null);

    try {
      await unpublishGuide(id);
      setPublished(false);
      setUrl(null);
      setNote("Link band ho gaya. Ab yeh kisi ke bhi phone par nahi khulega.");
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Link band nahi hua.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="contents">
      <button
        type="button"
        data-share-guide={id}
        onClick={() => void (published ? stop() : share())}
        disabled={busy}
        className="inline-flex min-h-[44px] items-center rounded-lg bg-white/8 px-4 text-sm font-semibold text-cream ring-1 ring-white/15 disabled:opacity-50"
      >
        {busy ? "Ruk jaiye" : published ? "Unpublish" : "Share"}
      </button>

      {published && url ? (
        <div
          data-share-panel={id}
          className="flex w-full flex-wrap items-center gap-2 rounded-lg bg-black/25 px-3 py-2 text-sm text-cream/70 ring-1 ring-white/10"
        >
          <span className="text-cream/45">Link:</span>
          <a
            href={url}
            data-share-link={id}
            target="_blank"
            rel="noreferrer"
            className="break-all font-semibold text-clay underline decoration-clay/40 underline-offset-4"
          >
            {url}
          </a>
        </div>
      ) : null}

      {note ? (
        <p data-share-note={id} className="w-full text-xs text-cream/50">
          {note}
        </p>
      ) : null}
    </div>
  );
}
