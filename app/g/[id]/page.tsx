import Link from "next/link";
import PublicGuide from "@/components/guide/PublicGuide";

// The id comes from the URL, so this page is built per request, not at build time.
export const instant = false;

export const metadata = {
  title: "A shared guide - quickyy",
  description: "A guide someone shared: one spoken, highlighted step at a time.",
};

export default async function SharedGuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/4 h-[460px] w-[460px] -translate-x-1/2 rounded-full bg-clay/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-cream/60 transition-colors hover:text-cream"
        >
          <span aria-hidden>←</span> quickyy
        </Link>
        <span className="text-sm text-cream/35">Ek kadam, ek awaaz</span>
      </div>

      <div className="relative z-10 mt-8 sm:mt-10">
        <PublicGuide id={id} />
      </div>
    </main>
  );
}
