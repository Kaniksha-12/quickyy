import type { ReactNode } from "react";

/** The handset itself: bezel, side buttons, and the rounded screen it holds. */
export default function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-[320px] shrink-0 sm:w-[360px]">
      <div
        aria-hidden
        className="absolute inset-x-8 -bottom-4 top-16 rounded-[3rem] bg-accent/15 blur-3xl"
      />

      <div className="relative rounded-[3rem] bg-[#211d1a] p-[11px] shadow-[0_40px_90px_-35px_rgba(0,0,0,0.95)] ring-1 ring-ink/15">
        <span
          aria-hidden
          className="absolute -left-[3px] top-[124px] h-9 w-[3px] rounded-l bg-[#3b332d]"
        />
        <span
          aria-hidden
          className="absolute -left-[3px] top-[180px] h-14 w-[3px] rounded-l bg-[#3b332d]"
        />
        <span
          aria-hidden
          className="absolute -right-[3px] top-[152px] h-20 w-[3px] rounded-r bg-[#3b332d]"
        />

        <div
          data-phone-screen
          className="relative h-[660px] overflow-hidden rounded-[2.45rem] bg-paper"
        >
          {children}
        </div>
      </div>
    </div>
  );
}

