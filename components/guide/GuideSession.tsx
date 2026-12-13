"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import PhoneShell from "@/components/PhoneShell";
import HighlightOverlay from "@/components/guide/HighlightOverlay";
import HelpRequest from "@/components/guide/HelpRequest";
import AskBox from "@/components/guide/AskBox";
import { useStepSpeech } from "@/hooks/useStepSpeech";
import { useVoiceCommands } from "@/hooks/useVoiceCommands";
import { VOICE_COMMANDS, voiceHelp, voiceLabels, type VoiceCommand } from "@/lib/voice-commands";
import { detailValue, hintFor, speechFor, textFor, type Guide, type Language } from "@/lib/guides";
import { uiText } from "@/lib/ui-copy";

export default function GuideSession({
  guide,
  language,
  languages,
  onLanguageChange,
}: {
  guide: Guide;
  language: Language;
  languages: Language[];
  onLanguageChange: (code: string) => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [muted, setMuted] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const valueRef = useRef<HTMLParagraphElement | null>(null);

  const { speak, stop, describeVoice, speaking, voicesReady } = useStepSpeech();
  const labels = voiceLabels(language.code);
  const mic = useVoiceCommands({
    speechLang: language.code === "en" ? "en-IN" : "hi-IN",
    onCommand: handleVoiceCommand,
  });

  const total = guide.steps.length;
  const step = guide.steps[stepIndex];
  const voice = describeVoice(language);
  const spokenKey = useRef("");

  const shownText = textFor(
    finished ? guide.finish.instruction : step.instruction,
    language.code,
  );
  const speechText = speechFor(
    finished ? guide.finish.instruction : step.instruction,
    finished ? guide.finish.spoken : step.spoken,
    language.code,
  );
  const audioUrl = finished ? null : step.audio?.[language.code];
  const typedValue = step.type === "type" ? detailValue(guide, step) : "";

  useEffect(() => setCopyStatus(null), [step.id]);

  /**
   * Copies the value. If the clipboard is not available, the value is selected
   * on the screen and the line says so, instead of pretending it copied.
   */
  async function copyValue() {
    const text = typedValue;
    if (!text) return;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopyStatus(hintFor(language, "copied"));
        return;
      }
    } catch {
      // No clipboard permission: fall through and select the text instead.
    }

    const node = valueRef.current;
    let selected = false;

    if (node && typeof window !== "undefined") {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
        selected = selection.toString().trim().length > 0;
      }
    }

    setCopyStatus(hintFor(language, selected ? "selected" : "paste"));
  }

  useEffect(() => {
    if (!voicesReady) return;

    if (muted) {
      stop();
      return;
    }

    const key = `${finished ? "finish" : step.id}:${language.code}`;
    if (spokenKey.current === key) return;

    spokenKey.current = key;
    speak(speechText, language, audioUrl);
  }, [audioUrl, finished, language, muted, speak, speechText, step.id, stop, voicesReady]);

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

  function toggleMute() {
    setMuted((current) => {
      if (!current) stop();
      return !current;
    });
  }

  function handleVoiceCommand(command: VoiceCommand) {
    if (command === "repeat") {
      repeat();
      return;
    }

    if (command === "next") {
      next();
      return;
    }

    if (command === "back") {
      back();
      return;
    }

    if (command === "stop") {
      mic.stop();
      stop();
      return;
    }

    const help = voiceHelp(language.code);
    setMuted(false);
    speak(help.spoken, language);
  }

  function repeat() {
    setMuted(false);
    speak(speechText, language, audioUrl);
  }

  const progress = finished ? 100 : ((stepIndex + 1) / total) * 100;
  const stepLabel = finished ? "Finished" : `Step ${stepIndex + 1} of ${total}`;

  return (
    <div className="flex w-full flex-col items-center gap-10 lg:flex-row lg:items-start lg:justify-center lg:gap-14">
      <PhoneShell>
        <div className="relative h-full w-full">
          {step.image.startsWith("blob:") ? (
            <img
              data-guide-image
              src={step.image}
              alt=""
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <Image
              data-guide-image
              src={step.image}
              alt=""
              fill
              sizes="(max-width: 640px) 320px, 360px"
              priority
              className="object-contain"
            />
          )}
          <HighlightOverlay target={finished ? null : step.target ?? null} />
        </div>
      </PhoneShell>

      <section aria-label="Guide steps" className="w-full max-w-md lg:pt-6">
        <div
          className="grid grid-cols-3 gap-2"
          role="group"
          aria-label="Language of this guide"
        >
          {languages.map((option) => {
            const active = option.code === language.code;
            return (
              <button
                key={option.code}
                type="button"
                lang={option.code}
                onClick={() => onLanguageChange(option.code)}
                aria-pressed={active}
                className={`min-h-[58px] rounded-2xl px-2 text-lg font-semibold transition-colors ${
                  active
                    ? "bg-accent text-paper"
                    : "bg-paper-2 text-ink/80 border-2 border-ink/70 hover:bg-ink/8"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <p data-guide-progress className="text-2xl font-semibold text-ink">
            {stepLabel}
          </p>
          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-paper-2"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={finished ? total : stepIndex + 1}
            aria-label="Guide progress"
          >
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {guide.source === "sample" ? (
          <p data-guide-sample className="mt-3 text-sm font-medium text-ink/60">
            {uiText(language.code === "hi" ? "hi" : "en", "sample.line")}
          </p>
        ) : null}

        <div className="hard-card-sm mt-6 rounded-3xl px-6 py-6">
          <p
            lang={language.code}
            className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-deep"
          >
            {textFor(finished ? guide.finish.title : step.title, language.code)}
          </p>
          <p
            aria-live="polite"
            lang={language.code}
            className="mt-3 text-[26px] leading-[1.35] font-medium text-ink sm:text-[28px]"
          >
            {shownText}
          </p>
          {!finished && step.type === "type" ? (
            <div className="mt-5 rounded-2xl border border-accent/45 bg-accent/8 px-4 py-4">
              <p
                ref={valueRef}
                data-type-value
                className="break-words text-[34px] leading-[1.25] font-bold text-ink select-all"
              >
                {typedValue}
              </p>
              <button
                type="button"
                data-copy-button
                onClick={copyValue}
                className="mt-4 min-h-[64px] w-full rounded-2xl bg-accent text-lg font-semibold text-paper transition-colors hover:bg-accent-deep"
              >
                Copy
              </button>
              <p
                data-copy-status
                aria-live="polite"
                className="mt-3 text-base leading-relaxed text-ink/75"
              >
                {copyStatus ?? hintFor(language, "paste")}
              </p>
            </div>
          ) : null}

          {voice.note ? (
            <p aria-live="polite" lang={language.code} className="mt-4 text-base text-accent-deep/90">
              {voice.note}
            </p>
          ) : null}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={back}
            disabled={stepIndex === 0 && !finished}
            className="min-h-[64px] rounded-2xl bg-paper-2 text-lg font-semibold text-ink border-2 border-ink/70 transition-colors hover:bg-ink/8 disabled:opacity-35"
          >
            Back
          </button>
          <button
            type="button"
            onClick={next}
            className="min-h-[64px] rounded-2xl bg-accent text-lg font-semibold text-paper transition-colors hover:bg-accent-deep"
          >
            {finished ? "Start again" : stepIndex === total - 1 ? "Finish" : "Next"}
          </button>
          <button
            type="button"
            onClick={repeat}
            aria-label="Repeat this step out loud"
            className="min-h-[64px] rounded-2xl bg-paper-2 text-lg font-semibold text-ink border-2 border-ink/70 transition-colors hover:bg-ink/8"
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
            className="min-h-[64px] rounded-2xl bg-paper-2 text-lg font-semibold text-ink border-2 border-ink/70 transition-colors hover:bg-ink/8"
          >
            {muted ? "Unmute" : "Mute"}
          </button>
        </div>

        <div className="mt-4">
          {mic.supported ? (
            <button
              type="button"
              data-voice-toggle
              aria-pressed={mic.listening}
              onClick={() => (mic.listening ? mic.stop() : mic.start())}
              className={`min-h-[64px] w-full rounded-2xl text-lg font-semibold transition-colors ${
                mic.listening
                  ? "bg-accent text-paper hover:bg-accent-deep"
                  : "bg-paper-2 text-ink border-2 border-ink/70 hover:bg-ink/8"
              }`}
            >
              <span aria-hidden className="mr-2">
                &#9673;
              </span>
              {mic.listening ? labels.turnOff : labels.turnOn}
            </button>
          ) : (
            <p data-voice-unsupported className="text-base leading-relaxed text-ink/65">
              {labels.unsupported}
            </p>
          )}

          {mic.state === "blocked" ? (
            <p data-voice-blocked className="mt-3 text-base leading-relaxed text-ink/80">
              {labels.blocked}
            </p>
          ) : null}
        </div>

        {mic.listening ? (
          <div
            data-voice-panel
            className="mt-4 rounded-2xl border border-accent/45 bg-accent/8 px-4 py-4"
          >
            <p data-voice-state className="text-lg font-semibold text-ink">
              {labels.listening}
            </p>
            <p className="mt-2 text-sm uppercase tracking-[0.14em] text-ink/65">
              {labels.commands}
            </p>
            <ul className="mt-2 flex flex-col gap-1">
              {VOICE_COMMANDS.map((spec) => (
                <li key={spec.command} data-voice-command={spec.command} className="text-base text-ink/85">
                  {spec.words.join(" / ")}
                </li>
              ))}
            </ul>

            {mic.heard ? (
              <p data-voice-heard className="mt-3 text-base text-ink/75">
                {labels.heard}: &quot;{mic.heard}&quot;
              </p>
            ) : null}

            {mic.missed ? (
              <p data-voice-unknown className="mt-2 text-base leading-relaxed text-ink/85">
                {labels.unknown}
              </p>
            ) : null}

            <button
              type="button"
              data-voice-stop
              onClick={mic.stop}
              className="mt-4 min-h-[64px] w-full rounded-2xl bg-accent text-lg font-semibold text-paper transition-colors hover:bg-accent-deep"
            >
              {labels.turnOff}
            </button>
          </div>
        ) : null}

        <HelpRequest
          guide={guide}
          guideTitle={textFor(guide.title, language.code)}
          stepTitle={textFor(step.title, language.code)}
          stepNumber={stepIndex + 1}
          languageCode={language.code}
        />

        <AskBox
          language={language.code}
          guideTitle={textFor(guide.title, language.code)}
          stepNumber={stepIndex + 1}
          stepTitle={textFor(step.title, language.code)}
          stepInstruction={shownText}
        />

        <p className="mt-4 text-sm text-ink/65">
          {speaking ? "Speaking now." : "Tap Repeat any time you want to hear the step again."}
        </p>
      </section>
    </div>
  );
}

