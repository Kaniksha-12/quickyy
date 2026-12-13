import Link from "next/link";
import PhoneFrame from "@/components/PhoneFrame";
import UpiFlow from "@/components/UpiFlow";
import LanguageSwitch from "@/components/LanguageSwitch";

export const metadata = {
  title: "Phone demo - quickyy",
  description: "Three mock UPI screens inside a phone frame.",
};

export default function DemoPage() {
  return (
    <main className="paper-grain relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:pt-12">
      <div className="relative z-10 mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
        <Link href="/" className="link-underline flex items-center gap-2 text-sm font-medium text-ink/75">
          <span aria-hidden>←</span> Home
        </Link>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-ink/65 sm:inline">Send money, 3 screens</span>
          <LanguageSwitch />
        </div>
      </div>

      <div className="relative z-10 mt-10 flex justify-center sm:mt-14">
        <PhoneFrame>
          <UpiFlow />
        </PhoneFrame>
      </div>

      <div className="relative z-10 mx-auto mt-10 max-w-sm text-center">
        <p className="text-sm leading-relaxed text-ink/70">
          Dummy data only. The same three screens also run as a guided walk
          through, one spoken step at a time.
        </p>
        <Link href="/guide" className="btn btn-primary mt-5 min-h-[56px] px-7 text-base">
          Open the guided version
          <span aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
