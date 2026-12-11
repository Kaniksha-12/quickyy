"use client";

import { useState } from "react";
import Link from "next/link";
import { helpLabels, helpMessageFor, toWhatsAppNumber, whatsappLink } from "@/lib/help-message";
import type { Guide } from "@/lib/guides";

/**
 * The "Main atak gayi" button. It asks before it does anything, opens WhatsApp
 * with the message ready, and never claims the message was sent: only she can
 * press Send inside WhatsApp.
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
  const [asking, setAsking] = useState(false);
  const [status, setStatus] = useState<{ kind: "ready" | "no-number"; url?: string } | null>(null);
  const labels = helpLabels(languageCode);

  const helperNumber = guide.details?.find((detail) => detail.key === "helperNumber")?.value ?? "";
  const helperName = guide.details?.find((detail) => detail.key === "helperName")?.value ?? "";
  const personName = guide.details?.find((detail) => detail.key === "name")?.value ?? "";
  const number = toWhatsAppNumber(helperNumber);

  function send() {
    setAsking(false);

    if (!number) {
      setStatus({ kind: "no-number" });
      return;
    }

    const text = helpMessageFor({
      guideTitle,
      stepNumber,
      stepTitle,
      personName,
      helperName,
      language: languageCode,
    });

    const url = whatsappLink(number, text);
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus({ kind: "ready", url });
  }

  return (
    <div className="mt-4">
      {status === null ? (
        <button
          type="button"
          data-stuck-button
          onClick={() => setAsking(true)}
          className="min-h-[64px] w-full rounded-2xl bg-white/8 text-lg font-semibold text-cream ring-1 ring-white/20 transition-colors hover:bg-white/15"
        >
          {labels.button}
        </button>
      ) : null}

      {asking ? (
        <div
          data-stuck-ask
          className="rounded-2xl border border-clay/50 bg-clay/10 px-4 py-4"
        >
          <p className="text-lg leading-relaxed text-cream">
            {labels.ask(helperName || (languageCode === "en" ? "the helper" : "helper"))}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              data-stuck-confirm
              onClick={send}
              className="min-h-[64px] flex-1 rounded-2xl bg-clay text-lg font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
            >
              {labels.confirm}
            </button>
            <button
              type="button"
              data-stuck-cancel
              onClick={() => setAsking(false)}
              className="min-h-[64px] flex-1 rounded-2xl bg-white/8 text-lg font-semibold text-cream ring-1 ring-white/20 transition-colors hover:bg-white/15"
            >
              {labels.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {status?.kind === "ready" ? (
        <div
          data-stuck-ready
          data-wa-url={status.url}
          className="rounded-2xl border border-white/15 bg-white/5 px-4 py-4"
        >
          <p className="text-lg leading-relaxed text-cream">{labels.ready}</p>
          <p className="mt-2 text-sm text-cream/50">{labels.deviceOnly}</p>
        </div>
      ) : null}

      {status?.kind === "no-number" ? (
        <div
          data-stuck-no-number
          className="rounded-2xl border border-white/15 bg-white/5 px-4 py-4"
        >
          <p className="text-lg leading-relaxed text-cream">{labels.noNumber}</p>
          <p className="mt-2 text-sm text-cream/50">{labels.deviceOnly}</p>
          {guide.source === "local" ? (
            <Link
              href={`/create?edit=${guide.id}`}
              data-stuck-add-number
              className="mt-3 inline-flex min-h-[56px] items-center rounded-xl bg-clay px-5 text-base font-semibold text-[#2a1810]"
            >
              {labels.addNumber}
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
