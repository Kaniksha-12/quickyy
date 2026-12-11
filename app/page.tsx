import Link from "next/link";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden px-6 py-8 sm:px-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-52 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-clay/12 blur-[130px]"
      />

      <header className="relative z-10 flex items-center justify-between">
        <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
          <span className="h-2.5 w-2.5 rounded-full bg-clay" />
          quickyy
        </span>
        <span className="text-sm text-cream/45">Preview build</span>
      </header>

      <section className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="mb-6 rounded-full border border-white/10 px-4 py-1.5 text-[11px] uppercase tracking-[0.18em] text-cream/55">
          For the parent who says beta, ek baar dikha do
        </p>
        <h1 className="font-display text-4xl leading-[1.08] tracking-tight text-cream sm:text-6xl">
          Step-by-step phone guidance for older adults, in their own language.
        </h1>
        <p className="mt-7 max-w-xl text-lg leading-relaxed text-cream/60">
          A daughter sets the steps up once. Her mother follows them on a phone
          screen, one highlighted step at a time, spoken out loud.
        </p>
        <Link
          href="/demo"
          className="mt-11 inline-flex items-center gap-3 rounded-full bg-clay px-8 py-4 text-lg font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
        >
          Try the phone demo
          <span aria-hidden>→</span>
        </Link>
        <p className="mt-6 text-sm text-cream/35">
          Mock screens. No real money moves.
        </p>
      </section>

      <footer className="relative z-10 flex items-center justify-between text-xs text-cream/30">
        <span>Hindi and English to start</span>
        <span>Built with Next.js</span>
      </footer>
    </main>
  );
}
