"use client";

import { useEffect, useRef, useState } from "react";
import PhoneFrame from "@/components/PhoneFrame";
import UpiFlow, { type UpiScreen } from "@/components/UpiFlow";
import HighlightOverlay from "@/components/guide/HighlightOverlay";
import { useStepSpeech } from "@/hooks/useStepSpeech";
import type { Guide, Language } from "@/lib/guides";

const LANGUAGE_BUTTONS: { id: Language; label: string }[] = [
  { id: "hi", label: "हिंदी" },
  { id: "en", label: "English" },
];

export default function GuideRunner({ guide }: { guide: Guide }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [language, setLanguage] = useState<Language>(guide.languages[0] ?? "hi");
  const [muted, setMuted] = useState(false);

  const { speak, stop, describeVoice, speaking, voicesReady } = useStepSpeech();

  const total = guide.steps.length;
  const step = guide.steps[stepIndex];
  const voice = describeVoice(language);
  const spokenKey = useRef("");

  const speechText = finished ? guide.finish.instruction[language] : step.instruction[language];

  useEffect(() => {
    if (!voicesReady) return;

    if (muted) {
      stop();
      return;
    }

    const key = `${finished ? "finish" : step.id}:${language}`;
    if (spokenKey.current === key) return;

    spokenKey.current = key;
    speak(speechText, language);
  }, [finished, language, muted, speak, speechText, step.id, stop, voicesReady]);

  useEffect(() => stop, [stop]);

  function goToStep(next: number) {
    setFinished(false);
    setStepIndex(Math.min(Math.max(next, 0), total - 1));
  }

  function next() {
    if (stepIndex === total - 1) {
      setFinished(true);
      return;
    }
    goToStep(stepIndex + 1);
  }

  function back() {
    if (finished) {
      setFinished(false);
      return;
    }
    goToStep(stepIndex - 1);
  }

  function startOver() {
    goToStep(0);
  }

  /** Keep the guide in step when the person taps the real button on the mock screen. */
  function handleScreenChange(nextScreen: UpiScreen) {
    if (finished) {
      startOver();
      return;
    }

    if (nextScreen === step.screen) return;

    const forward = guide.steps.findIndex(
      (candidate, index) => index > stepIndex && candidate.screen === nextScreen,
    );
    if (forward !== -1) {
      setStepIndex(forward);
      return;
    }

    for (let index = stepIndex - 1; index >= 0; index -= 1) {
      if (guide.steps[index].screen === nextScreen) {
        setStepIndex(index);
        return;
      }
    }
  }

  function toggleMute() {
    setMuted((current) => {
      if (!current) stop();
      return !current;
    });
  }

  function repeat() {
    setMuted(false);
    speak(speechText, language);
  }

  const progress = finished ? 100 : ((stepIndex + 1) / total) * 100;
  const stepLabel = finished ? "Finished" : `Step ${stepIndex + 1} of ${total}`;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center lg:gap-14">
      <PhoneFrame overlay={<HighlightOverlay targetId={finished ? null : step.target} />}>
        <UpiFlow screen={step.screen} onNavigate={handleScreenChange} />
      </PhoneFrame>

      <section aria-label="Guide steps" className="w-full max-w-md lg:pt-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-cream/45">
            {guide.title[language]}
          </p>
          <div className="flex gap-2" role="group" aria-label="Language">
            {LANGUAGE_BUTTONS.map((option) => {
              const active = option.id === language;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setLanguage(option.id)}
                  aria-pressed={active}
                  className={`min-h-[48px] rounded-full px-4 text-base font-semibold transition-colors ${
                    active
                      ? "bg-clay text-[#2a1810]"
                      : "bg-white/8 text-cream/70 ring-1 ring-white/15 hover:bg-white/15"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <p data-guide-progress className="text-2xl font-semibold text-cream">
            {stepLabel}
          </p>
          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={finished ? total : stepIndex + 1}
            aria-label="Guide progress"
          >
            <div
              className="h-full rounded-full bg-clay transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-7 rounded-3xl border border-white/10 bg-white/5 px-6 py-6">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-clay">
            {finished ? guide.finish.title[language] : step.title[language]}
          </p>
          <p
            aria-live="polite"
            lang={language}
            className="mt-3 text-[26px] leading-[1.35] font-medium text-cream sm:text-[28px]"
          >
            {speechText}
          </p>
          <p className="mt-4 text-base text-cream/45" aria-live="polite">
            {voice.note}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={back}
            disabled={stepIndex === 0 && !finished}
            className="min-h-[64px] rounded-2xl bg-white/8 text-lg font-semibold text-cream ring-1 ring-white/15 transition-colors hover:bg-white/15 disabled:opacity-35"
          >
            Back
          </button>
          <button
            type="button"
            onClick={next}
            className="min-h-[64px] rounded-2xl bg-clay text-lg font-semibold text-[#2a1810] transition-colors hover:bg-clay-deep"
          >
            {finished ? "Start again" : stepIndex === total - 1 ? "Finish" : "Next"}
          </button>
          <button
            type="button"
            onClick={repeat}
            aria-label="Repeat this step out loud"
            className="min-h-[64px] rounded-2xl bg-white/8 text-lg font-semibold text-cream ring-1 ring-white/15 transition-colors hover:bg-white/15"
          >
            <span aria-hidden className="mr-2">
              ↻
            </span>
            Repeat
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Turn the voice back on" : "Mute the voice"}
            className="min-h-[64px] rounded-2xl bg-white/8 text-lg font-semibold text-cream ring-1 ring-white/15 transition-colors hover:bg-white/15"
          >
            <span aria-hidden className="mr-2">
              {muted ? "🔇" : "🔊"}
            </span>
            {muted ? "Unmute" : "Mute"}
          </button>
        </div>

        <p className="mt-4 text-sm text-cream/35">
          {speaking ? "Speaking now." : "Tap Repeat any time you want to hear the step again."}
        </p>
      </section>
    </div>
  );
}
