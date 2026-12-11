"use client";

import { useEffect, useState } from "react";
import { SCREEN_PREFIX, getScreen, getStoredGuide } from "@/lib/local-guides";
import { textFor } from "@/lib/guides";
import { isPublished, publishGuide, unpublishGuide } from "@/lib/share";

type Preview = {
  title: string;
  fromDevice: boolean;
  steps: { key: string; line: string; image: string }[];
};

/**
 * Share opens a guide to anyone with the link, so it shows exactly what will
 * become public before it does it: the screenshots themselves and the line of
 * every step. Unpublishing is one press, because closing a link is safe.
 */
export default function ShareControl({ id }: { id: string }) {
  const [published, setPublished] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fromDevice, setFromDevice] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let alive = true;

    isPublished(id).then((value) => {
      if (alive) setPublished(value);
    });

    // A guide built from screenshots she took is the one that can carry a real
    // bank screen, a real bill or a real name, so its Share button warns.
    getStoredGuide(id).then((guide) => {
      if (!alive || !guide) return;
      setFromDevice(guide.steps.some((step) => step.image.startsWith(SCREEN_PREFIX)));
    });

    return () => {
      alive = false;
    };
  }, [id]);

  async function openConfirm() {
    setNote(null);
    setBusy(true);

    try {
      const guide = await getStoredGuide(id);
      if (!guide) throw new Error("Yeh guide is device par nahi mila.");

      const steps: Preview["steps"] = [];

      for (const step of guide.steps) {
        let image = step.image;

        if (step.image.startsWith(SCREEN_PREFIX)) {
          const blob = await getScreen(step.image.slice(SCREEN_PREFIX.length));
          image = blob ? URL.createObjectURL(blob) : "";
        }

        steps.push({
          key: step.id,
          image,
          line: textFor(step.instruction, guide.languages[0] ?? "hi"),
        });
      }

      setPreview({
        title: textFor(guide.title, guide.languages[0] ?? "hi"),
        fromDevice: guide.steps.some((step) => step.image.startsWith(SCREEN_PREFIX)),
        steps,
      });
      setConfirming(true);
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Share nahi hua.");
    } finally {
      setBusy(false);
    }
  }

  function closeConfirm() {
    for (const step of preview?.steps ?? []) {
      if (step.image.startsWith("blob:")) URL.revokeObjectURL(step.image);
    }

    setPreview(null);
    setConfirming(false);
  }

  async function share() {
    setBusy(true);
    setNote(null);

    try {
      const link = await publishGuide(id);
      setUrl(link);
      setPublished(true);
      closeConfirm();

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
        data-share-warning={fromDevice && !published ? "true" : "false"}
        onClick={() => void (published ? stop() : openConfirm())}
        disabled={busy}
        className={
          fromDevice && !published
            ? "inline-flex min-h-[44px] items-center rounded-lg bg-clay/15 px-4 text-sm font-semibold text-clay ring-1 ring-clay/60 disabled:opacity-50"
            : "inline-flex min-h-[44px] items-center rounded-lg bg-white/8 px-4 text-sm font-semibold text-cream ring-1 ring-white/15 disabled:opacity-50"
        }
      >
        {busy ? "Ruk jaiye" : published ? "Unpublish" : "Share"}
      </button>

      {fromDevice && !published ? (
        <span data-share-warning-line={id} className="w-full text-xs text-clay/80">
          Is guide ki screenshots aapne li hain. Share se pehle dekh lijiye ki unme koi personal cheez na ho.
        </span>
      ) : null}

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

      {confirming && preview ? (
        <div
          data-share-confirm={id}
          role="dialog"
          aria-modal="true"
          aria-label="Share karne se pehle"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/15 bg-ink-2 p-5 text-cream shadow-2xl">
            <p className="text-xs uppercase tracking-[0.16em] text-cream/40">Share karne se pehle</p>
            <h2 className="mt-2 text-xl font-semibold" lang="hi">
              {preview.title}
            </h2>
            <p data-share-confirm-line className="mt-2 text-sm text-cream/70">
              Yeh link jise bhejenge, wahi khol payega. Neeche wali screenshots aur lines us link par kisi ko bhi
              dikhengi. Naam, number, balance ya koi bhi personal cheez dikh rahi ho to Cancel dabaiye aur pehle
              guide theek kijiye.
            </p>

            <ul className="mt-4 flex flex-col gap-3">
              {preview.steps.map((step, index) => (
                <li
                  key={step.key}
                  data-share-confirm-step={step.key}
                  className="flex items-start gap-3 rounded-2xl bg-white/5 p-3"
                >
                  {step.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      data-share-confirm-image={step.key}
                      src={step.image}
                      alt=""
                      className="h-36 w-24 shrink-0 rounded-lg bg-white object-cover object-top ring-1 ring-white/10"
                    />
                  ) : (
                    <span className="h-36 w-24 shrink-0 rounded-lg bg-white/10" aria-hidden />
                  )}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs uppercase tracking-[0.14em] text-cream/40">Step {index + 1}</span>
                    <span lang="hi" className="text-sm text-cream/80">
                      {step.line}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-share-cancel
                onClick={closeConfirm}
                disabled={busy}
                className="min-h-[48px] rounded-full bg-white/8 px-5 text-sm font-semibold text-cream ring-1 ring-white/15 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                data-share-accept
                onClick={() => void share()}
                disabled={busy}
                className="min-h-[48px] rounded-full bg-clay px-5 text-sm font-semibold text-[#2a1810] disabled:opacity-50"
              >
                {busy ? "Share ho raha hai" : "Haan, share karo"}
              </button>
              <span className="text-xs text-cream/40">Link band karna ek press ka kaam hai.</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
