import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/landing/Reveal";
import { getGuides, textFor } from "@/lib/guides";

const STEPS = [
  {
    title: "Ek baar set karo",
    body: "Screenshots daalo, jahan dabana hai wahan ring rakho, aur Hinglish mein line likho. Paanch minute mein ek guide taiyaar.",
  },
  {
    title: "Quickyy raasta dikhata hai",
    body: "Har kadam par ring usi button par jaati hai aur line awaaz mein sunai deti hai. Aap taiyaar ho tab agla kadam.",
  },
  {
    title: "Madad ek button door",
    body: "\u201cMain atak gayi\u201d dabao. Jisne guide banaya uske liye WhatsApp par message taiyaar khulta hai, bhejne ke liye Send dabana hai.",
  },
];

const FEATURES = [
  {
    title: "Sahi button par ring",
    body: "Screenshot par theek wahi jagah ring ghoomti hai jahan dabana hai, phone kisi bhi size ka ho.",
  },
  {
    title: "Awaaz mein Hinglish",
    body: "Line screen par Roman Hinglish mein rehti hai, aur sunane ke liye Hindi awaaz. Marathi, Punjabi, Gujarati aur Bengali bhi.",
  },
  {
    title: "Type karna bhi sikhata hai",
    body: "Naam, pata, consumer number: bade aksharon mein dikhta hai aur Copy button milta hai. Type karke galti karne ki zaroorat nahi.",
  },
  {
    title: "Bina haath lagaye",
    body: "\u201cAage\u201d, \u201cpeeche\u201d, \u201cphir se bolo\u201d bolke guide chalta hai. Mic tab tak band rehta hai jab tak aap on na karo.",
  },
  {
    title: "Paisa jaane se pehle",
    body: "Jahan paisa katta hai, wahan PIN ka kadam alag se bataya jaata hai, aur PIN kisi ko na batane ki baat saaf likhi hoti hai.",
  },
  {
    title: "Kuch khud nahi karta",
    body: "Quickyy dikhata hai, samjhata hai, bolta hai. Button aap dabate ho. WhatsApp ka message bhi aap Send karte ho.",
  },
];

const STATS = [
  {
    figure: "55.3%",
    body: "website ke kaam 65 saal se badi umar ke log poore kar paate hain, jabki 21 se 55 saal walon ka 74.5% hota hai.",
    source: "Nielsen Norman Group, 2013",
    href: "https://www.nngroup.com/articles/usability-for-senior-citizens/",
  },
  {
    figure: "77%",
    body: "65 saal se badi umar ke log kehte hain ki naya device chalane ke liye unhe kisi ka saath chahiye.",
    source: "Pew Research Center, 2014",
    href: "https://www.pewresearch.org/internet/2014/04/03/older-adults-and-technology-use/",
  },
];

export default function Home() {
  const guides = getGuides();

  return (
    <main className="relative overflow-hidden">
      <header className="sticky top-0 z-30 border-b border-white/8 bg-ink/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <span className="h-2.5 w-2.5 rounded-full bg-clay" />
            quickyy
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-cream/60 sm:flex" aria-label="Sections">
            <a className="transition-colors hover:text-cream" href="#kaise">
              Kaise chalta hai
            </a>
            <a className="transition-colors hover:text-cream" href="#kya">
              Kya karta hai
            </a>
            <a className="transition-colors hover:text-cream" href="#guides">
              Guides
            </a>
          </nav>
          <Link
            href="/guide"
            data-cta="hero-nav"
            className="inline-flex min-h-[44px] items-center rounded-full bg-clay px-5 text-sm font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
          >
            Guide kholo
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-0 h-[420px] w-[420px] rounded-full bg-clay/10 blur-[120px]"
        />
        <div className="relative z-10">
          <p className="hero-in text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/45">
            Unke liye jo phone par atak jaate hain
          </p>
          <h1 className="hero-in mt-5 font-display text-[42px] leading-[1.05] tracking-tight text-cream sm:text-6xl">
            Kaunsa button?{" "}
            <span className="text-clay">Quickyy dikha dega.</span>
          </h1>
          <p className="hero-in mt-6 max-w-xl text-lg leading-relaxed text-cream/65">
            Beti ya beta ek baar guide bana deta hai. Uske baad Quickyy screenshot par ring ghumata hai,
            Hinglish mein bolke batata hai, aur aap khud button dabate ho. Kuch bhi apne aap nahi hota.
          </p>
          <div className="hero-in mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/guide"
              data-cta="hero-primary"
              className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-clay px-7 text-base font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
            >
              Guide chalao
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/create"
              data-cta="hero-secondary"
              className="inline-flex min-h-[56px] items-center rounded-full px-7 text-base font-semibold text-cream ring-1 ring-white/20 transition-colors hover:bg-white/10"
            >
              Apna guide banao
            </Link>
          </div>
        </div>

        <Reveal className="relative z-10" delay={120}>
          <div className="mx-auto w-full max-w-[360px]">
            <div className="relative rounded-[2.2rem] border border-white/10 bg-[#211d1a] p-2.5 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
              <div className="relative overflow-hidden rounded-[1.9rem] bg-cream">
                <div className="relative aspect-[760/1484] w-full">
                  <Image
                    src="/guides/upi/1-amount.png"
                    alt=""
                    fill
                    sizes="(max-width: 640px) 320px, 360px"
                    className="object-cover"
                    priority
                  />
                  <span
                    aria-hidden
                    data-hero-ring
                    className="hero-ring absolute left-1/2 top-[53%] aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-clay bg-clay/20"
                  />
                </div>
              </div>
            </div>
            <div className="relative -mt-6 ml-2 max-w-[280px] rounded-2xl border border-clay/40 bg-ink-2/95 px-4 py-3 text-base leading-snug text-cream shadow-lg">
              <span className="text-clay">Quickyy:</span> “Rakam wale khaane mein 1,250 likho, phir neeche
              Continue dabao.”
            </div>
          </div>
        </Reveal>
      </section>

      {/* How it works */}
      <section id="kaise" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-cream sm:text-4xl">Kaise chalta hai</h2>
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <Reveal key={step.title} delay={index * 90}>
              <article
                data-how-card
                className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-clay/15 text-sm font-bold text-clay">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-semibold text-cream">{step.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-cream/60">{step.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* What it does */}
      <section id="kya" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-cream sm:text-4xl">Quickyy kya karta hai</h2>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 3) * 80}>
              <article
                data-feature-card
                className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <h3 className="flex items-start gap-2.5 text-lg font-semibold text-cream">
                  <span aria-hidden className="mt-1.5 h-4 w-1 shrink-0 rounded-full bg-clay" />
                  {feature.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-cream/60">{feature.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p
            data-testing-note
            className="mt-6 rounded-2xl border border-clay/35 bg-clay/10 px-5 py-4 text-base leading-relaxed text-cream/80"
          >
            <span className="font-semibold text-clay">Abhi test mein:</span> Gemini se apne shabdon mein
            sawaal poochna (uske liye chhota backend aur ek key chahiye, tab tak nahi joda), aur guide ko
            ek phone se doosre phone par seedha bhejna.
          </p>
        </Reveal>
      </section>

      {/* Guides */}
      <section id="guides" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-cream sm:text-4xl">
            Abhi kaun kaun se kaam
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-cream/60">
            Nau guide taiyaar hain, har ek screenshot ke saath. Koi bhi kholo aur dekho.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide, index) => (
            <Reveal key={guide.id} delay={(index % 3) * 60}>
              <Link
                href={`/guide?guide=${guide.id}`}
                data-guide-card={guide.id}
                className="flex h-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-4 transition-colors hover:border-clay/40 hover:bg-white/[0.07]"
              >
                <span lang="hi" className="text-base font-semibold text-cream">
                  {textFor(guide.title, "hi")}
                </span>
                <span className="shrink-0 text-sm text-cream/40">{guide.steps.length} kadam</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Why it matters */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <Reveal>
          <h2 className="font-display text-3xl tracking-tight text-cream sm:text-4xl">Kyun zaroori hai</h2>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-cream/60">
            Website aur apps maan lete hain ki sabko pata hai button kahan hota hai. Ghar mein ek hi banda
            hota hai jo har baar dikhata hai, aur uske paas time nahi hota.
          </p>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {STATS.map((stat, index) => (
            <Reveal key={stat.figure} delay={index * 100}>
              <article data-stat-card className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                <p className="font-display text-5xl tracking-tight text-clay">{stat.figure}</p>
                <p className="mt-3 text-base leading-relaxed text-cream/70">{stat.body}</p>
                <a
                  href={stat.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-sm text-cream/45 underline decoration-white/20 underline-offset-4 hover:text-cream/70"
                >
                  {stat.source}
                </a>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Open it */}
      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <Reveal>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 sm:p-10">
            <h2 className="font-display text-3xl tracking-tight text-cream sm:text-4xl">Khol ke dekho</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-cream/65">
              Yeh abhi ek prototype hai, browser mein chalta hai. Koi account nahi, koi server nahi:
              aapke banaye guide, unke screenshots aur details usi browser ke andar rehte hain, aur
              “main atak gayi” ka message aap khud WhatsApp se bhejte ho.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/guide"
                className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-clay px-7 text-base font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
              >
                Guide chalao
                <span aria-hidden>→</span>
              </Link>
              <Link
                href="/create"
                className="inline-flex min-h-[56px] items-center rounded-full px-7 text-base font-semibold text-cream ring-1 ring-white/20 transition-colors hover:bg-white/10"
              >
                Apna guide banao
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-white/8 px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-sm text-cream/35 sm:flex-row sm:items-center sm:justify-between">
          <span>Quickyy: phone ke kaam, ek ek kadam, apni bhasha mein.</span>
          <span>Banaya ek beti ne, jo wahi button dobara samjhate samjhate thak gayi thi.</span>
        </div>
      </footer>
    </main>
  );
}
