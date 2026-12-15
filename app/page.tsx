"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Reveal from "@/components/landing/Reveal";
import LiveDemo from "@/components/landing/LiveDemo";
import GuideCard from "@/components/landing/GuideCard";
import StatCard from "@/components/landing/StatCard";
import LanguageSwitch from "@/components/LanguageSwitch";
import FeatureCard from "@/components/landing/FeatureCard";
import { FEATURE_CARDS, HOW_CARDS, STAT_CARDS, TRUST_CARDS } from "@/data/features";
import { GUIDE_CARDS } from "@/data/guides";
import { textFor } from "@/lib/guides";
import { uiText } from "@/lib/ui-copy";
import { useUiLang } from "@/lib/ui-language";

export default function Home() {
  const [language] = useUiLang();
  const t = (key: string, values?: Record<string, string | number>) => uiText(language, key, values);

  return (
    <main className="paper-grain relative overflow-hidden">
      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
            <span
              aria-hidden
              className="grid h-8 w-8 place-items-center rounded-full border-2 border-ink bg-accent font-display text-base leading-none text-paper"
            >
              q
            </span>
            quickyy
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium sm:flex" aria-label="Sections">
            <a className="link-underline text-ink/80" href="#kaise">
              {t("nav.how")}
            </a>
            <a className="link-underline text-ink/80" href="#kya">
              {t("nav.safety")}
            </a>
            <a className="link-underline text-ink/80" href="#guides">
              {t("nav.guides")}
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitch />
            <Link
              href="/guide"
              data-cta="hero-nav"
              className="btn btn-primary hidden min-h-[44px] px-5 text-sm sm:inline-flex"
            >
              {t("nav.open")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-16">
        <div className="relative z-10">
          <p className="sticker hero-in max-w-full text-[10px] uppercase tracking-[0.14em] sm:text-[11px] sm:tracking-[0.16em]">
            {t("hero.kicker")}
          </p>
          <h1 className="hero-in mt-6 font-display text-[40px] leading-[0.98] tracking-tight text-ink sm:text-6xl">
            {t("hero.titleLead")} <span className="text-accent">{t("hero.titleTail")}</span>
          </h1>
          <p className="hero-in mt-6 max-w-xl text-lg leading-relaxed text-ink/75">{t("hero.body")}</p>
          <div className="hero-in mt-8 flex flex-wrap items-center gap-3">
            <Link href="/guide" data-cta="hero-primary" className="btn btn-primary min-h-[56px] px-7 text-base">
              {t("hero.cta")}
              <span aria-hidden>→</span>
            </Link>
            <Link href="/create" data-cta="hero-secondary" className="btn btn-quiet min-h-[56px] px-7 text-base">
              {t("hero.ctaAlt")}
            </Link>
          </div>
        </div>

        <Reveal className="relative z-10" delay={120}>
          <HeroPhone line={t("hero.speech")} />
        </Reveal>
      </section>

      {/* Live demo */}
      <section className="mx-auto max-w-6xl scroll-mt-24 border-t-2 border-dashed border-ink/25 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{t("landing.demo.title")}</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink/75">{t("landing.demo.body")}</p>
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-8">
            <LiveDemo />
          </div>
        </Reveal>
      </section>

      {/* Guides */}
      <section id="guides" className="mx-auto max-w-6xl scroll-mt-24 border-t-2 border-dashed border-ink/25 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{t("guides.title")}</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink/75">{t("guides.body")}</p>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">
          {GUIDE_CARDS.map((guide, index) => (
            <Reveal key={guide.id} delay={(index % 3) * 60}>
              <GuideCard
                id={guide.id}
                title={textFor(guide.title, language)}
                stepsLabel={t("guides.steps", { n: guide.steps })}
                scriptLang={language === "hi" ? "hi-Latn" : "en"}
                image={guide.image}
                sampleLabel={t("guides.sampleChip")}
              />
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="kaise" className="mx-auto max-w-6xl scroll-mt-24 border-t-2 border-dashed border-ink/25 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{t("how.title")}</h2>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {HOW_CARDS.map((step, index) => (
            <Reveal key={step.title} delay={index * 90}>
              <article className="hard-card-sm hard-lift h-full p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-ink bg-butter text-sm font-bold text-ink">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold text-ink">{t(step.title)}</h3>
                <p className="mt-2 text-base leading-relaxed text-ink/75">{t(step.body)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* What it shows */}
      <section className="mx-auto max-w-6xl border-t-2 border-dashed border-ink/25 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{t("what.title")}</h2>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURE_CARDS.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 3) * 80}>
              <FeatureCard
                title={t(feature.title)}
                body={t(feature.body)}
                image={feature.image}
                ring={feature.ring}
              />
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p className="mt-6 border-2 border-dashed border-ink/40 bg-paper-2 px-5 py-4 text-base leading-relaxed text-ink/80">
            <span className="font-bold text-accent-deep">{t("what.testingLabel")}</span> {t("what.testing")}
          </p>
        </Reveal>
      </section>

      {/* Trust */}
      <section id="kya" className="mx-auto max-w-6xl scroll-mt-24 border-t-2 border-dashed border-ink/25 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{t("trust.title")}</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink/75">{t("trust.body")}</p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {TRUST_CARDS.map((item, index) => (
            <Reveal key={item.title} delay={index * 80}>
              <article className="hard-card-sm h-full p-5">
                <h3 className="flex items-start gap-2.5 text-lg font-bold text-ink">
                  <span aria-hidden className="mt-1.5 h-4 w-1.5 shrink-0 rounded-full bg-accent" />
                  {t(item.title)}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-ink/75">{t(item.body)}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Why it matters */}
      <section className="mx-auto max-w-6xl border-t-2 border-dashed border-ink/25 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{t("why.title")}</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink/75">{t("why.body")}</p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {STAT_CARDS.map((stat, index) => (
            <Reveal key={stat.figure} delay={index * 100}>
              <StatCard figure={stat.figure} body={t(stat.body)} source={stat.source} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Open it */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <Reveal>
          <div className="hard-card p-7 sm:p-10">
            <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">{t("open.title")}</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ink/75">{t("open.body")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/guide" className="btn btn-primary min-h-[56px] px-7 text-base">
                {t("open.cta")}
                <span aria-hidden>→</span>
              </Link>
              <Link href="/create" className="btn btn-quiet min-h-[56px] px-7 text-base">
                {t("open.ctaAlt")}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t-2 border-ink px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-sm text-ink/70 sm:flex-row sm:items-center sm:justify-between">
          <span>{t("footer.left")}</span>
          <span>{t("footer.right")}</span>
        </div>
      </footer>
    </main>
  );
}

/**
 * The hero phone. It leans a little towards the pointer and settles flat when
 * the pointer leaves, which is the only 3D on the page. Devices that ask for
 * less motion get the same phone, standing still.
 */
function HeroPhone({ line }: { line: string }) {
  const [lean, setLean] = useState({ x: 0, y: 0 });
  const still = useRef(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => {
      still.current = query.matches;
    };

    read();
    query.addEventListener("change", read);

    return () => query.removeEventListener("change", read);
  }, []);

  function leanWith(event: ReactPointerEvent<HTMLDivElement>) {
    if (still.current) return;

    const box = event.currentTarget.getBoundingClientRect();
    const across = (event.clientX - box.left) / box.width - 0.5;
    const down = (event.clientY - box.top) / box.height - 0.5;

    setLean({ x: down * -9, y: across * 12 });
  }

  return (
    <div
      className="tilt-stage relative mx-auto w-full max-w-[340px]"
      onPointerMove={leanWith}
      onPointerLeave={() => setLean({ x: 0, y: 0 })}
    >
      <div
        className="tilt-body relative"
        style={{ transform: `rotateX(${lean.x}deg) rotateY(${lean.y}deg)` }}
      >
        <div className="rounded-[2.4rem] border-2 border-ink bg-ink p-2.5 shadow-[10px_10px_0_var(--color-ink)]">
          <div className="relative overflow-hidden rounded-[1.9rem] bg-paper">
            <div className="relative aspect-[1014/1980] w-full">
              <Image
                src="/guides/upi/3-amount.png"
                alt=""
                fill
                sizes="(max-width: 640px) 320px, 340px"
                className="object-contain"
                priority
              />
              <span
                aria-hidden
                className="hero-ring absolute left-1/2 top-[52%] aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accent bg-accent/20"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 border-2 border-ink bg-butter px-4 py-3 text-base leading-snug text-ink shadow-[4px_4px_0_var(--color-ink)]">
        <span className="font-bold text-accent-deep">Quickyy:</span> {line}
      </div>
    </div>
  );
}
