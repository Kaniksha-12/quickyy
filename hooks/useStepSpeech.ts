"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { Language } from "@/lib/guides";

export type VoiceMatch = "hindi" | "indian-english" | "english" | "none";

type SpeechStatus = "pending" | "unsupported" | "ready";

type Snapshot = {
  status: SpeechStatus;
  voices: SpeechSynthesisVoice[];
};

const HINDI = /^hi([-_]|$)/i;
const HINDI_INDIA = /^hi[-_]in/i;
const ENGLISH_INDIA = /^en[-_]in/i;
const ENGLISH = /^en([-_]|$)/i;

const EMPTY: Snapshot = { status: "pending", voices: [] };

let snapshot: Snapshot = EMPTY;
const listeners = new Set<() => void>();
let started = false;

function publish(next: Snapshot) {
  snapshot = next;
  for (const listener of listeners) listener();
}

/** Reads the device's voice list once and keeps everyone who asks in step. */
function start() {
  if (started || typeof window === "undefined") return;
  started = true;

  if (!("speechSynthesis" in window)) {
    publish({ status: "unsupported", voices: [] });
    return;
  }

  const synth = window.speechSynthesis;

  const load = () => {
    const voices = synth.getVoices();
    if (voices.length === 0) return;
    publish({ status: "ready", voices });
  };

  synth.addEventListener("voiceschanged", load);
  load();

  // Some browsers fill the voice list a moment after the first call.
  window.setTimeout(() => {
    if (snapshot.status === "pending") {
      publish({ status: "ready", voices: window.speechSynthesis.getVoices() });
    }
  }, 900);
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return EMPTY;
}

function pickVoice(voices: SpeechSynthesisVoice[], language: Language) {
  if (language === "hi") {
    const hindi =
      voices.find((voice) => HINDI_INDIA.test(voice.lang)) ??
      voices.find((voice) => HINDI.test(voice.lang));
    if (hindi) return { voice: hindi, match: "hindi" as const };

    const indianEnglish = voices.find((voice) => ENGLISH_INDIA.test(voice.lang));
    if (indianEnglish) return { voice: indianEnglish, match: "indian-english" as const };

    return { voice: null, match: "none" as const };
  }

  const indianEnglish = voices.find((voice) => ENGLISH_INDIA.test(voice.lang));
  if (indianEnglish) return { voice: indianEnglish, match: "indian-english" as const };

  const english = voices.find((voice) => ENGLISH.test(voice.lang));
  if (english) return { voice: english, match: "english" as const };

  return { voice: null, match: "none" as const };
}

/**
 * Speaks a step with the best voice the device has for the chosen language,
 * and says plainly in the UI when it has no usable voice at all.
 */
export function useStepSpeech() {
  const { status, voices } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, language: Language) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;

      const synth = window.speechSynthesis;
      const { voice } = pickVoice(voices, language);
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = language === "hi" ? "hi-IN" : "en-IN";
      if (voice) utterance.voice = voice;
      utterance.rate = 0.92;
      utterance.pitch = 1;

      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);

      synth.cancel();
      synth.speak(utterance);
      return true;
    },
    [voices],
  );

  const describeVoice = useCallback(
    (language: Language): { match: VoiceMatch; note: string } => {
      if (status === "unsupported") {
        return { match: "none", note: "This browser cannot read text aloud." };
      }

      if (status === "pending") {
        return { match: "none", note: "Looking for a voice on this device..." };
      }

      if (voices.length === 0) {
        return {
          match: "none",
          note: "No voices are installed in this browser, so the steps cannot be read aloud. The words are still on screen.",
        };
      }

      const { voice, match } = pickVoice(voices, language);

      if (language === "hi") {
        if (match === "hindi") return { match, note: `Hindi voice: ${voice?.name}` };
        if (match === "indian-english") {
          return {
            match,
            note: `No Hindi voice on this device. Reading in Indian English instead: ${voice?.name}`,
          };
        }
        return {
          match,
          note: "No Hindi or Indian English voice on this device, so this step cannot be read aloud. The words are still on screen.",
        };
      }

      if (match === "none") {
        return { match, note: "No English voice on this device, so this step cannot be read aloud." };
      }

      return { match, note: `English voice: ${voice?.name}` };
    },
    [status, voices],
  );

  return {
    speak,
    stop,
    describeVoice,
    speaking,
    voicesReady: status === "ready",
    supported: status !== "unsupported",
  };
}
