import Link from "next/link";
import GuideRunner from "@/components/guide/GuideRunner";
import SyncBar from "@/components/SyncBar";
import LanguageSwitch from "@/components/LanguageSwitch";
import { getDefaultGuide, getDefaultLanguage, getGuides } from "@/lib/guides";

export const metadata = {
  title: "Guided demo - quickyy",
  description: "Walk a phone task one spoken, highlighted step at a time.",
};

export default function GuidePage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link href="/demo" className="link-underline flex items-center gap-2 text-sm font-medium text-ink/75">
          <span aria-hidden>←</span> Plain demo
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-ink/65 sm:inline">Guided steps, spoken out loud</span>
          <LanguageSwitch />
        </div>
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
