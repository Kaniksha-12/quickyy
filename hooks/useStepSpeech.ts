"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { Language } from "@/lib/guides";

type SpeechStatus = "pending" | "unsupported" | "ready";

type Snapshot = {
  status: SpeechStatus;
  voices: SpeechSynthesisVoice[];
};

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

/**
 * The voice for one language, or nothing. A voice for a different language is
 * never used: the step is spoken in the language the person picked or not at all.
 */
export function findVoice(voices: SpeechSynthesisVoice[], language: Language) {
  const wanted = language.speechLang.toLowerCase();
  const base = wanted.split("-")[0];

  return (
    voices.find((voice) => voice.lang.toLowerCase() === wanted) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(`${base}-`)) ??
    voices.find((voice) => voice.lang.toLowerCase() === base) ??
    null
  );
}

export function useStepSpeech() {
  const { status, voices } = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [speaking, setSpeaking] = useState(false);

  const stop = useCallback(() => {
    if (typeof window === "undefined") return;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  /**
   * Speaks a step. A recorded file wins over the device voice when the guide
   * carries one, so a good voice can be shipped per language later.
   */
  const speak = useCallback(
    (text: string, language: Language, audioUrl?: string | null) => {
      if (typeof window === "undefined") return false;

      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        setSpeaking(true);
        void audio.play();
        return true;
      }

      if (!("speechSynthesis" in window)) return false;

      const voice = findVoice(voices, language);
      if (!voice) return false;

      const synth = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = language.speechLang;
      utterance.voice = voice;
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

  /** Whether this device can read the step out, and what to say when it cannot. */
  const describeVoice = useCallback(
    (language: Language): { available: boolean; note: string | null } => {
      if (status === "pending") return { available: false, note: null };
      if (status === "unsupported") return { available: false, note: language.voiceMissing };

      const voice = findVoice(voices, language);
      if (!voice) return { available: false, note: language.voiceMissing };

      return { available: true, note: null };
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
