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
      if (!guide) throw new Error("That guide was not found on this device.");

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
      setNote(error instanceof Error ? error.message : "Sharing did not go through.");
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
        setNote("The link is ready and copied. Send it to whoever needs it.");
      } catch {
        setNote("The link is ready. Copy it below.");
      }
    } catch (error) {
      setNote(error instanceof Error ? error.message : "Sharing did not go through.");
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
      setNote("The link is closed. It will not open on anyone's phone now.");
    } catch (error) {
      setNote(error instanceof Error ? error.message : "The link was not closed.");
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
            ? "btn min-h-[44px] px-4 text-sm text-accent-deep ring-2 ring-accent/60 disabled:opacity-60"
            : "btn btn-quiet min-h-[44px] px-4 text-sm disabled:opacity-60"
        }
      >
        {busy ? "One moment" : published ? "Unpublish" : "Share"}
      </button>

      {fromDevice && !published ? (
        <span data-share-warning-line={id} className="w-full text-xs leading-relaxed text-accent-deep">
          These are the screenshots you took. Before sharing, check that they do not show anything personal.
        </span>
      ) : null}

      {published && url ? (
        <div
          data-share-panel={id}
          className="flex w-full flex-wrap items-center gap-2 rounded-lg border-2 border-ink/20 bg-paper-2 px-3 py-2 text-sm text-ink/75"
        >
          <span className="text-ink/60">Link:</span>
          <a
            href={url}
            data-share-link={id}
            target="_blank"
            rel="noreferrer"
            className="break-all font-semibold text-accent-deep underline decoration-accent/50 underline-offset-4"
          >
            {url}
          </a>
        </div>
      ) : null}

      {note ? (
        <p data-share-note={id} className="w-full text-xs text-ink/70">
          {note}
        </p>
      ) : null}

      {confirming && preview ? (
        <div
          data-share-confirm={id}
          role="dialog"
          aria-modal="true"
          aria-label="Before you share"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4"
        >
          <div className="hard-card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5 text-ink">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink/60">Before you share</p>
            <h2 className="mt-2 text-xl font-bold">
              {preview.title}
            </h2>
            <p data-share-confirm-line className="mt-2 text-sm leading-relaxed text-ink/75">
              Only the person you send this link to can open it. The screenshots and lines below will be
              visible to anyone with that link. If a name, number, balance or anything personal is showing,
              tap Cancel and fix the guide first.
            </p>

            <ul className="mt-4 flex flex-col gap-3">
              {preview.steps.map((step, index) => (
                <li
                  key={step.key}
                  data-share-confirm-step={step.key}
                  className="flex items-start gap-3 rounded-2xl border-2 border-ink/15 bg-paper-2 p-3"
                >
                  {step.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      data-share-confirm-image={step.key}
                      src={step.image}
                      alt=""
                      className="h-36 w-24 shrink-0 rounded-lg bg-paper object-cover object-top ring-1 ring-ink/15"
                    />
                  ) : (
                    <span className="h-36 w-24 shrink-0 rounded-lg bg-ink/10" aria-hidden />
                  )}
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">
                      Step {index + 1}
                    </span>
                    <span className="text-sm text-ink/85">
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
                className="btn btn-quiet min-h-[48px] px-5 text-sm disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                data-share-accept
                onClick={() => void share()}
                disabled={busy}
                className="btn btn-primary min-h-[48px] px-5 text-sm disabled:opacity-60"
              >
                {busy ? "Sharing" : "Yes, share it"}
              </button>
              <span className="text-xs text-ink/65">Closing the link takes one press.</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
