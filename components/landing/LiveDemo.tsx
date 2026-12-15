"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { getGuides, textFor } from "@/lib/guides";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

/**
 * Three steps of the UPI guide, tappable right here on the landing page. It
 * reads the same data the guide reads, so the demo cannot drift away from the
 * real thing, and it stops at three steps: enough to show how a step looks
 * without asking anyone to sign in.
 */
const DEMO_GUIDE = "send-money-upi";
const SHOWN = 3;

export default function LiveDemo() {
  const [language] = useUiLang();
  const [at, setAt] = useState(0);
  const t = (key: string, values?: Record<string, string | number>) => uiText(language, key, values);

  const guide = getGuides().find((candidate) => candidate.id === DEMO_GUIDE);
  if (!guide) return null;

  const steps = guide.steps.slice(0, SHOWN);
  const step = steps[at];
  const last = at === steps.length - 1;
  const scriptLang = language === "hi" ? "hi-Latn" : "en";

  return (
    <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)] sm:gap-10">
      <div className="mx-auto w-full max-w-[260px]">
        <div className="rounded-[2.1rem] border-2 border-ink bg-ink p-2 shadow-[8px_8px_0_var(--color-ink)]">
          <div className="relative overflow-hidden rounded-[1.65rem] bg-paper">
            <div className="relative aspect-[1014/1980] w-full">
              <Image
                src={step.image}
                alt=""
                fill
                sizes="260px"
                className="object-contain"
              />
              {step.target ? (
                <span
                  aria-hidden
                  className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accent bg-accent/20"
                  style={{
                    left: `${step.target.x}%`,
                    top: `${step.target.y}%`,
                    width: `${(step.target.radius ?? 18) * 2}%`,
                  }}
                />
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ink/50">
          {t("landing.demo.step", { n: at + 1, total: steps.length })}
        </p>
        <p lang={scriptLang} className="mt-3 text-xl font-bold leading-snug text-ink sm:text-2xl">
          {textFor(step.title, language)}
        </p>
        <p lang={scriptLang} className="mt-2 text-base leading-relaxed text-ink/75">
          {textFor(step.instruction, language)}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setAt((current) => Math.min(current + 1, steps.length - 1))}
            disabled={last}
            className="btn btn-primary min-h-[52px] px-6 text-base disabled:opacity-40"
          >
            {t("landing.demo.next")}
          </button>
          <button
            type="button"
            onClick={() => setAt((current) => Math.max(current - 1, 0))}
            disabled={at === 0}
            className="btn btn-quiet min-h-[52px] px-6 text-base disabled:opacity-40"
          >
            {t("landing.demo.back")}
          </button>
          {last ? (
            <Link href={`/guide?guide=${DEMO_GUIDE}`} className="btn btn-quiet min-h-[52px] px-6 text-base">
              {t("landing.demo.open")}
            </Link>
          ) : null}
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink/55">{t("landing.demo.note")}</p>
      </div>
    </div>
  );
}
