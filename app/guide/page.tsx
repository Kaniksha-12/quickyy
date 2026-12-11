import Link from "next/link";
import GuideRunner from "@/components/guide/GuideRunner";
import SyncBar from "@/components/SyncBar";
import { getDefaultGuide, getDefaultLanguage, getGuides } from "@/lib/guides";

export const metadata = {
  title: "Guided demo - quickyy",
  description: "Walk a phone task one spoken, highlighted step at a time.",
};

export default function GuidePage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/4 h-[460px] w-[460px] -translate-x-1/2 rounded-full bg-clay/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/demo"
          className="flex items-center gap-2 text-sm text-cream/60 transition-colors hover:text-cream"
        >
          <span aria-hidden>←</span> Plain demo
        </Link>
        <span className="text-sm text-cream/35">Guided steps, spoken out loud</span>
      </div>

      <div className="relative z-10 mt-8 sm:mt-10">
        <SyncBar />
        <GuideRunner
          guides={getGuides()}
          initialGuideId={getDefaultGuide().id}
          initialLanguage={getDefaultLanguage()}
        />
      </div>
    </main>
  );
}
