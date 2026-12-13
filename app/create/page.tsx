import Link from "next/link";
import GuideEditor from "@/components/create/GuideEditor";
import SyncBar from "@/components/SyncBar";
import LanguageSwitch from "@/components/LanguageSwitch";
import { getLanguages } from "@/lib/guides";

export const metadata = {
  title: "Create a guide - quickyy",
  description: "Add your own screenshots, mark where to tap, and write the line in her language.",
};

export default function CreatePage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-20 pt-8 sm:px-8 sm:pt-12">
      <div className="relative z-10 mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link href="/" className="link-underline flex items-center gap-2 text-sm font-medium text-ink/75">
          <span aria-hidden>←</span> Home
        </Link>
        <LanguageSwitch />
      </div>

      <div className="relative z-10 mt-6">
        <SyncBar />
        <GuideEditor languages={getLanguages()} />
      </div>
    </main>
  );
}
