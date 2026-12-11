"use client";

import { useState } from "react";

export type UpiScreen = "amount" | "pin" | "success";

type UpiFlowProps = {
  /** Screen to show. Leave it out and the flow moves itself. */
  screen?: UpiScreen;
  /** Called when the flow wants to move to another screen. */
  onNavigate?: (screen: UpiScreen) => void;
};

const PAYEE = {
  name: "Ramesh Kumar",
  handle: "ramesh.kumar@okhdfcbank",
  initials: "RK",
};

const AMOUNT = "1,250";

export default function UpiFlow({ screen, onNavigate }: UpiFlowProps) {
  const [internalStep, setInternalStep] = useState<UpiScreen>("amount");

  const step = screen ?? internalStep;

  function go(next: UpiScreen) {
    setInternalStep(next);
    onNavigate?.(next);
  }

  return (
    <div className="flex h-full flex-col">
      {step === "amount" && <AmountScreen onContinue={() => go("pin")} />}
      {step === "pin" && (
        <PinScreen onBack={() => go("amount")} onPay={() => go("success")} />
      )}
      {step === "success" && <SuccessScreen onDone={() => go("amount")} />}
    </div>
  );
}

function ScreenHeader({
  label,
  onBack,
}: {
  label: string;
  onBack: () => void;
}) {
  return (
    <header className="flex items-center justify-between">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 text-xl text-espresso ring-1 ring-espresso/10 active:bg-sand"
      >
        <span aria-hidden>←</span>
      </button>
      <span className="text-sm font-semibold tracking-wide text-mocha">
        {label}
      </span>
      <span className="h-11 w-11" aria-hidden />
    </header>
  );
}

function AmountScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <>
      <ScreenHeader label="Send money" onBack={onContinue} />

      <div className="mt-7 flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sand text-xl font-semibold text-espresso">
          {PAYEE.initials}
        </div>
        <p className="mt-3 text-xl font-semibold text-espresso">{PAYEE.name}</p>
        <p className="text-sm text-mocha">{PAYEE.handle}</p>
      </div>

      <div
        data-guide-target="amount-card"
        className="mt-7 rounded-3xl border border-espresso/10 bg-white/75 px-5 py-6 text-center"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-mocha">
          Amount
        </p>
        <p className="mt-2 flex items-baseline justify-center gap-1 text-espresso">
          <span className="text-2xl text-mocha">₹</span>
          <span className="text-5xl font-semibold tracking-tight">{AMOUNT}</span>
        </p>
        <p className="mt-2 text-sm text-mocha">For medicines</p>
      </div>

      <div className="mt-auto space-y-3 pt-6">
        <p className="rounded-2xl bg-sand/70 px-4 py-3 text-sm text-espresso/70">
          Paying from HDFC Bank ...4412
        </p>
        <button
          type="button"
          data-guide-target="amount-continue"
          onClick={onContinue}
          className="h-16 w-full rounded-2xl bg-espresso text-lg font-semibold text-cream active:bg-espresso/90"
        >
          Continue
        </button>
      </div>
    </>
  );
}

function PinScreen({ onBack, onPay }: { onBack: () => void; onPay: () => void }) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  // The PIN lives with the screen, so leaving the screen clears it.
  const [pin, setPin] = useState("");

  function addDigit(digit: string) {
    setPin((current) => (current.length < 6 ? current + digit : current));
  }

  function removeDigit() {
    setPin((current) => current.slice(0, -1));
  }

  return (
    <>
      <ScreenHeader label="UPI PIN" onBack={onBack} />

      <div className="mt-8 text-center">
        <p className="text-lg font-semibold text-espresso">Enter UPI PIN</p>
        <p className="mt-1 text-sm text-mocha">
          Paying ₹{AMOUNT} to {PAYEE.name}
        </p>
      </div>

      <div className="mt-7 flex justify-center gap-3">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <span
            key={index}
            className={`h-3.5 w-3.5 rounded-full transition-colors ${
              index < pin.length ? "bg-espresso" : "bg-espresso/15"
            }`}
          />
        ))}
      </div>

      <div data-guide-target="pin-keypad" className="mt-8 grid grid-cols-3 gap-2.5">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => addDigit(key)}
            className="h-14 rounded-2xl bg-white/75 text-2xl font-semibold text-espresso ring-1 ring-espresso/10 active:bg-sand"
          >
            {key}
          </button>
        ))}
        <span aria-hidden />
        <button
          type="button"
          onClick={() => addDigit("0")}
          className="h-14 rounded-2xl bg-white/75 text-2xl font-semibold text-espresso ring-1 ring-espresso/10 active:bg-sand"
        >
          0
        </button>
        <button
          type="button"
          onClick={removeDigit}
          aria-label="Delete last digit"
          className="flex h-14 items-center justify-center rounded-2xl text-mocha active:bg-sand"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              d="M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9L2.5 12 9 5Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M12.2 9.6l4.8 4.8M17 9.6l-4.8 4.8"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      <div className="mt-auto pt-6">
        <button
          type="button"
          data-guide-target="pin-pay"
          onClick={onPay}
          disabled={pin.length < 6}
          className="h-16 w-full rounded-2xl bg-espresso text-lg font-semibold text-cream transition-opacity disabled:opacity-30"
        >
          Pay ₹{AMOUNT}
        </button>
      </div>
    </>
  );
}

function SuccessScreen({ onDone }: { onDone: () => void }) {
  return (
    <>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-mint/10">
          <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden>
            <path
              d="M4 12.5l5 5L20 6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-mint"
            />
          </svg>
        </div>
        <p className="mt-6 text-3xl font-semibold tracking-tight text-espresso">
          ₹{AMOUNT} sent
        </p>
        <p className="mt-1 text-base text-mocha">to {PAYEE.name}</p>

        <div
          data-guide-target="success-summary"
          className="mt-7 w-full space-y-2 rounded-2xl border border-espresso/10 bg-white/60 px-4 py-3.5 text-left text-xs text-mocha"
        >
          <div className="flex justify-between">
            <span>Reference</span>
            <span className="font-mono text-espresso/80">4471 8820 9931</span>
          </div>
          <div className="flex justify-between">
            <span>Time</span>
            <span className="text-espresso/80">Today, 9:41 AM</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="mt-6 h-16 w-full rounded-2xl bg-espresso text-lg font-semibold text-cream active:bg-espresso/90"
      >
        Done
      </button>
    </>
  );
}
