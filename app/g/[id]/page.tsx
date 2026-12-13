import Link from "next/link";
import PublicGuide from "@/components/guide/PublicGuide";
import LanguageSwitch from "@/components/LanguageSwitch";

// The id comes from the URL, so this page is built per request, not at build time.
export const instant = false;

export const metadata = {
  title: "A shared guide - quickyy",
  description: "A guide someone shared: one spoken, highlighted step at a time.",
};

export default async function SharedGuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link href="/" className="link-underline flex items-center gap-2 text-sm font-medium text-ink/75">
          <span aria-hidden>←</span> quickyy
        </Link>
        <LanguageSwitch noteKey="public.tagline" />
      </div>

      <div className="relative z-10 mt-8 sm:mt-10">
        <PublicGuide id={id} />
      </div>
    </main>
  );
}
