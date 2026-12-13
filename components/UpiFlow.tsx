"use client";

import { useState } from "react";

type Step = "amount" | "pin" | "success";

const PAYEE = {
  name: "Ramesh Kumar",
  handle: "ramesh.kumar@okhdfcbank",
  initials: "RK",
};

const AMOUNT = "1,250";

export default function UpiFlow() {
  const [step, setStep] = useState<Step>("amount");
  const [pin, setPin] = useState("");

  function addDigit(digit: string) {
    setPin((current) => (current.length < 6 ? current + digit : current));
  }

  function removeDigit() {
    setPin((current) => current.slice(0, -1));
  }

  function startOver() {
    setPin("");
    setStep("amount");
  }

  return (
    <div className="flex h-full flex-col">
      {step === "amount" && <AmountScreen onContinue={() => setStep("pin")} />}
      {step === "pin" && (
        <PinScreen
          pin={pin}
          onDigit={addDigit}
          onBackspace={removeDigit}
          onBack={() => {
            setPin("");
            setStep("amount");
          }}
          onPay={() => setStep("success")}
        />
      )}
      {step === "success" && <SuccessScreen onDone={startOver} />}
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
        className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 text-xl text-ink/85 ring-1 ring-ink/15 active:bg-paper-2"
      >
        <span aria-hidden>←</span>
      </button>
      <span className="text-sm font-semibold tracking-wide text-ink/70">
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
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-paper-2 text-xl font-semibold text-ink/85">
          {PAYEE.initials}
        </div>
        <p className="mt-3 text-xl font-semibold text-ink/85">{PAYEE.name}</p>
        <p className="text-sm text-ink/70">{PAYEE.handle}</p>
      </div>

      <div className="mt-7 rounded-3xl border border-ink/15 bg-paper/90 px-5 py-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/70">
          Amount
        </p>
        <p className="mt-2 flex items-baseline justify-center gap-1 text-ink/85">
          <span className="text-2xl text-ink/70">₹</span>
          <span className="text-5xl font-semibold tracking-tight">{AMOUNT}</span>
        </p>
        <p className="mt-2 text-sm text-ink/70">For medicines</p>
      </div>

      <div className="mt-auto space-y-3 pt-6">
        <p className="rounded-2xl bg-paper-2/70 px-4 py-3 text-sm text-ink/70">
          Paying from HDFC Bank ...4412
        </p>
        <button
          type="button"
          onClick={onContinue}
          className="h-16 w-full rounded-2xl bg-paper text-lg font-semibold text-ink active:bg-ink/85"
        >
          Continue
        </button>
      </div>
    </>
  );
}

function PinScreen({
  pin,
  onDigit,
  onBackspace,
  onBack,
  onPay,
}: {
  pin: string;
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onBack: () => void;
  onPay: () => void;
}) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

  return (
    <>
      <ScreenHeader label="UPI PIN" onBack={onBack} />

      <div className="mt-8 text-center">
        <p className="text-lg font-semibold text-ink/85">Enter UPI PIN</p>
        <p className="mt-1 text-sm text-ink/70">
          Paying ₹{AMOUNT} to {PAYEE.name}
        </p>
      </div>

      <div className="mt-7 flex justify-center gap-3">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <span
            key={index}
            className={`h-3.5 w-3.5 rounded-full transition-colors ${
              index < pin.length ? "bg-paper" : "bg-ink/15"
            }`}
          />
        ))}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2.5">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onDigit(key)}
            className="h-14 rounded-2xl bg-paper/90 text-2xl font-semibold text-ink/85 ring-1 ring-ink/15 active:bg-paper-2"
          >
            {key}
          </button>
        ))}
        <span aria-hidden />
        <button
          type="button"
          onClick={() => onDigit("0")}
          className="h-14 rounded-2xl bg-paper/90 text-2xl font-semibold text-ink/85 ring-1 ring-ink/15 active:bg-paper-2"
        >
          0
        </button>
        <button
          type="button"
          onClick={onBackspace}
          aria-label="Delete last digit"
          className="flex h-14 items-center justify-center rounded-2xl text-ink/70 active:bg-paper-2"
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
          onClick={onPay}
          disabled={pin.length < 6}
          className="h-16 w-full rounded-2xl bg-paper text-lg font-semibold text-ink transition-opacity disabled:opacity-30"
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
        <p className="mt-6 text-3xl font-semibold tracking-tight text-ink/85">
          ₹{AMOUNT} sent
        </p>
        <p className="mt-1 text-base text-ink/70">to {PAYEE.name}</p>

        <div className="mt-7 w-full space-y-2 rounded-2xl border border-ink/15 bg-white/60 px-4 py-3.5 text-left text-xs text-ink/70">
          <div className="flex justify-between">
            <span>Reference</span>
            <span className="font-mono text-ink/80">4471 8820 9931</span>
          </div>
          <div className="flex justify-between">
            <span>Time</span>
            <span className="text-ink/80">Today, 9:41 AM</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="mt-6 h-16 w-full rounded-2xl bg-paper text-lg font-semibold text-ink active:bg-ink/85"
      >
        Done
      </button>
    </>
  );
}

