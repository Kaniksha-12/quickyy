"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { matchVoiceCommand, type VoiceCommand } from "@/lib/voice-commands";

type RecognitionResult = {
  resultIndex: number;
  results: { length: number; [index: number]: { [index: number]: { transcript: string } } };
};

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: RecognitionResult) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type RecognitionCtor = new () => RecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;

  const candidate = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };

  return candidate.SpeechRecognition ?? candidate.webkitSpeechRecognition ?? null;
}

export type VoiceState = "off" | "listening" | "blocked" | "unsupported";

/**
 * Listens for the handful of words that drive a guide. Off until it is asked
 * for, stopped the moment it is told to stop, and never left running quietly:
 * the caller shows the listening state for as long as `state` is "listening".
 */
export function useVoiceCommands({
  speechLang,
  onCommand,
}: {
  speechLang: string;
  onCommand: (command: VoiceCommand) => void;
}) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<VoiceState>("off");
  const [heard, setHeard] = useState<string | null>(null);
  const [missed, setMissed] = useState(false);
  const recognition = useRef<RecognitionLike | null>(null);
  const wanted = useRef(false);
  const handler = useRef(onCommand);

  handler.current = onCommand;

  useEffect(() => {
    setSupported(Boolean(recognitionCtor()));
  }, []);

  const stop = useCallback(() => {
    wanted.current = false;
    setState("off");

    const current = recognition.current;
    if (!current) return;

    try {
      current.stop();
    } catch {
      // Nothing to stop.
    }
  }, []);

  const start = useCallback(() => {
    const Ctor = recognitionCtor();

    if (!Ctor) {
      setSupported(false);
      setState("unsupported");
      return;
    }

    wanted.current = true;
    setHeard(null);
    setMissed(false);

    if (!recognition.current) {
      const created = new Ctor();
      created.continuous = true;
      created.interimResults = false;

      created.onresult = (event) => {
        let text = "";

        for (let index = event.resultIndex ?? 0; index < event.results.length; index += 1) {
          text += event.results[index]?.[0]?.transcript ?? "";
        }

        const said = text.trim();
        if (!said) return;

        setHeard(said);
        const command = matchVoiceCommand(said);

        if (command) {
          setMissed(false);
          setState("listening");
          handler.current(command);
        } else {
          // Heard something, but not a command: stay listening, say so.
          setMissed(true);
          setState("listening");
        }
      };

      created.onerror = (event) => {
        const reason = event?.error ?? "";

        // No microphone to open, or the mic is refused: stop wanting to listen,
        // so the screen never keeps claiming it is listening when it is not.
        if (
          reason === "not-allowed" ||
          reason === "service-not-allowed" ||
          reason === "audio-capture"
        ) {
          wanted.current = false;
          setState("blocked");
          return;
        }

        // The browser's speech service dropped out: stop this attempt, leave the
        // buttons as the way on, and let the person start it again.
        if (reason === "network") {
          wanted.current = false;
          setState("off");
        }
      };

      // The engine stops itself after a pause; keep listening until told to stop.
      created.onend = () => {
        if (!wanted.current) {
          setState("off");
          return;
        }

        try {
          created.start();
        } catch {
          wanted.current = false;
          setState("off");
        }
      };

      recognition.current = created;
    }

    recognition.current.lang = speechLang;

    try {
      recognition.current.start();
      setState("listening");
    } catch {
      wanted.current = false;
      setState("off");
    }
  }, [speechLang]);

  useEffect(
    () => () => {
      wanted.current = false;
      try {
        recognition.current?.abort();
      } catch {
        // The page is going away; nothing to clean up.
      }
    },
    [],
  );

  return { supported, state, heard, missed, start, stop, listening: state === "listening" };
}
