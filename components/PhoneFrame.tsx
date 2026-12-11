import type { ReactNode } from "react";
import PhoneShell from "@/components/PhoneShell";

export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <PhoneShell>
      <div
        aria-hidden
        className="absolute left-1/2 top-[10px] z-30 h-[26px] w-[96px] -translate-x-1/2 rounded-full bg-[#151210]"
      />
      <StatusBar />
      <div className="flex h-full flex-col px-6 pb-8 pt-[52px]">{children}</div>
      <div
        aria-hidden
        className="absolute bottom-2.5 left-1/2 h-[5px] w-[110px] -translate-x-1/2 rounded-full bg-espresso/25"
      />
    </PhoneShell>
  );
}

function StatusBar() {
  return (
    <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-7 pt-4 text-[13px] font-semibold text-espresso">
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <span className="flex items-end gap-[2px]">
          <span className="h-1.5 w-[3px] rounded-sm bg-espresso/70" />
          <span className="h-2.5 w-[3px] rounded-sm bg-espresso/70" />
          <span className="h-3.5 w-[3px] rounded-sm bg-espresso/70" />
          <span className="h-[18px] w-[3px] rounded-sm bg-espresso/20" />
        </span>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden>
          <path
            d="M1.2 4.3a9.8 9.8 0 0 1 13.6 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            className="text-espresso/70"
          />
          <path
            d="M3.8 7.1a6.3 6.3 0 0 1 8.4 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
            className="text-espresso/70"
          />
          <circle cx="8" cy="10.2" r="1.3" className="fill-espresso/70" />
        </svg>
        <span className="flex items-center gap-[2px]">
          <span className="relative h-[12px] w-[23px] rounded-[3px] border border-espresso/45 p-[2px]">
            <span className="block h-full w-[70%] rounded-[1px] bg-espresso/70" />
          </span>
          <span className="h-[4px] w-[2px] rounded-r-sm bg-espresso/45" />
        </span>
      </span>
    </div>
  );
}
