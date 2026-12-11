import Link from "next/link";
import PhoneFrame from "@/components/PhoneFrame";
import UpiFlow from "@/components/UpiFlow";

export const metadata = {
  title: "Phone demo - quickyy",
  description: "Three mock UPI screens inside a phone frame.",
};

export default function DemoPage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-16 pt-8 sm:pt-12">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-clay/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-cream/60 transition-colors hover:text-cream"
        >
          <span aria-hidden>←</span> Home
        </Link>
        <span className="text-sm text-cream/35">Send money, 3 screens</span>
      </div>

      <div className="relative z-10 mt-10 flex justify-center sm:mt-14">
        <PhoneFrame>
          <UpiFlow />
        </PhoneFrame>
      </div>

      <div className="relative z-10 mx-auto mt-10 max-w-sm text-center">
        <p className="text-sm leading-relaxed text-cream/40">
          Dummy data only. The same three screens also run as a guided walk
          through, one spoken step at a time.
        </p>
        <Link
          href="/guide"
          className="mt-5 inline-flex min-h-[56px] items-center gap-2 rounded-full bg-clay px-7 text-base font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
        >
          Open the guided version
          <span aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
