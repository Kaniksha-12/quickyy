import GuideEditor from "@/components/create/GuideEditor";
import SyncBar from "@/components/SyncBar";
import { getLanguages } from "@/lib/guides";

export const metadata = {
  title: "Create a guide - quickyy",
  description: "Add your own screenshots, mark where to tap, and write the line in her language.",
};

export default function CreatePage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-20 pt-8 sm:px-8 sm:pt-12">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-clay/10 blur-[120px]"
      />

      <div className="relative z-10">
        <SyncBar />
        <GuideEditor languages={getLanguages()} />
      </div>
    </main>
  );
}
