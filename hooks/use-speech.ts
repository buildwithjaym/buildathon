"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type SpeechLanguage = "fil-PH" | "en-PH";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
  message?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const candidateWindow = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return (
    candidateWindow.SpeechRecognition ??
    candidateWindow.webkitSpeechRecognition ??
    null
  );
}

function subscribeNoop(): () => void {
  return () => {};
}

function getRecognitionSupport(): boolean {
  return Boolean(getRecognitionConstructor());
}

function getSpeechSynthesisSupport(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function getServerSupport(): boolean {
  return false;
}

function speechErrorMessage(code: string, lang: SpeechLanguage): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone access was blocked. Allow the mic in your browser settings, or type the phrase below.";
    case "audio-capture":
      return "No microphone was found. You can still type or tap a phrase.";
    case "network":
      return "Live speech needs a connection in this browser. Type the phrase instead.";
    case "language-not-supported":
      return lang === "fil-PH"
        ? "This browser cannot recognize Tagalog speech. Switch to English or type the phrase."
        : "This browser cannot recognize English speech. Try another browser or type the phrase.";
    default:
      return "Speech recognition stopped. Tap the mic to try again, or type the phrase.";
  }
}

interface UseSpeechRecognitionOptions {
  lang: SpeechLanguage;
  onFinalResult: (text: string) => void;
  onInterimResult?: (text: string) => void;
}

export function useSpeechRecognition({
  lang,
  onFinalResult,
  onInterimResult,
}: UseSpeechRecognitionOptions) {
  const callbacksRef = useRef({ onFinalResult, onInterimResult });
  useEffect(() => {
    callbacksRef.current = { onFinalResult, onInterimResult };
  }, [onFinalResult, onInterimResult]);

  const supported = useSyncExternalStore(
    subscribeNoop,
    getRecognitionSupport,
    getServerSupport,
  );
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const wantsListeningRef = useRef(false);
  const restartTimerRef = useRef<number | null>(null);

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!supported) return;
    const Recognition = getRecognitionConstructor();
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setError(null);
      setListening(true);
    };

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result?.[0]?.transcript ?? "";
        if (result?.isFinal) {
          finalText += ` ${transcript}`;
        } else {
          interimText += ` ${transcript}`;
        }
      }

      const cleanInterim = interimText.trim();
      setInterim(cleanInterim);
      callbacksRef.current.onInterimResult?.(cleanInterim);

      const cleanFinal = finalText.trim();
      if (cleanFinal) {
        setInterim("");
        callbacksRef.current.onInterimResult?.("");
        callbacksRef.current.onFinalResult(cleanFinal);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech" || event.error === "aborted") {
        return;
      }
      wantsListeningRef.current = false;
      setListening(false);
      setInterim("");
      setError(speechErrorMessage(event.error, lang));
    };

    recognition.onend = () => {
      setListening(false);
      setInterim("");
      if (!wantsListeningRef.current) return;

      // Chrome ends a recognition session after a pause. Restart it so the
      // traveler can keep a conversation going with one tap.
      clearRestartTimer();
      restartTimerRef.current = window.setTimeout(() => {
        if (!wantsListeningRef.current) return;
        try {
          recognition.start();
        } catch {
          // InvalidStateError means it is already starting.
        }
      }, 250);
    };

    recognitionRef.current = recognition;

    return () => {
      wantsListeningRef.current = false;
      clearRestartTimer();
      recognition.onstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // Ignore teardown errors.
      }
      recognitionRef.current = null;
    };
  }, [clearRestartTimer, lang, supported]);

  useEffect(() => {
    return () => {
      wantsListeningRef.current = false;
      clearRestartTimer();
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore teardown errors.
      }
    };
  }, [clearRestartTimer]);

  const start = useCallback(() => {
    setError(null);
    const recognition = recognitionRef.current;
    if (!recognition) {
      setError(
        "Live speech is not available in this browser. Type the phrase instead.",
      );
      return;
    }
    wantsListeningRef.current = true;
    try {
      recognition.start();
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "InvalidStateError") {
        return;
      }
      setError("Could not start the microphone. Please try again.");
      wantsListeningRef.current = false;
    }
  }, []);

  const stop = useCallback(() => {
    wantsListeningRef.current = false;
    clearRestartTimer();
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors.
    }
    setListening(false);
  }, [clearRestartTimer]);

  const toggle = useCallback(() => {
    if (wantsListeningRef.current) {
      stop();
    } else {
      start();
    }
  }, [start, stop]);

  return {
    supported,
    listening,
    interim,
    error,
    start,
    stop,
    toggle,
    clearError: () => setError(null),
  };
}

export function useChavacanoSpeech() {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getSpeechSynthesisSupport,
    getServerSupport,
  );
  const [speaking, setSpeaking] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (!supported) return;

    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((voice) => voice.lang.toLowerCase() === "es-ph") ??
        voices.find((voice) => voice.lang.toLowerCase().startsWith("es-")) ??
        voices.find((voice) => voice.lang.toLowerCase().startsWith("fil")) ??
        null;
      voiceRef.current = preferred;
    };

    pickVoice();
    window.speechSynthesis.addEventListener("voiceschanged", pickVoice);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", pickVoice);
      window.speechSynthesis.cancel();
    };
  }, [supported]);

  const speak = useCallback((text: string) => {
    if (
      !text.trim() ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      return false;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voiceRef.current;
    utterance.lang = voice?.lang ?? "es-ES";
    if (voice) utterance.voice = voice;
    utterance.rate = 0.88;
    utterance.pitch = 1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
    return true;
  }, []);

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  return { supported, speaking, speak, stop };
}
