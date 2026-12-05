"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Clock3,
  Info,
  Languages,
  Mic,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  Waves,
  WifiOff,
  X,
} from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { PhrasebookPanel } from "@/components/translate/phrasebook-panel";
import { ShowToLocal } from "@/components/translate/show-to-local";
import { TranslationResult } from "@/components/translate/translation-result";
import { Button } from "@/components/ui/button";
import {
  CHAVACANO_FEATURED_PHRASES,
  CHAVACANO_PHRASES,
  translateToChavacano,
} from "@/lib/chavacano";
import {
  clearSavedTranslations,
  loadSavedTranslations,
  saveTranslationToHistory,
} from "@/lib/storage";
import { cn } from "@/lib/utils";
import {
  useChavacanoSpeech,
  useSpeechRecognition,
  type SpeechLanguage,
} from "@/hooks/use-speech";
import type {
  ChavacanoPhrase,
  ChavacanoSourceLanguage,
  ChavacanoTranslation,
  SavedChavacanoTranslation,
} from "@/types/chavacano";

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy approach.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

function sourceTextForPhrase(
  phrase: ChavacanoPhrase,
  sourceLanguage: ChavacanoSourceLanguage,
): string {
  return sourceLanguage === "Tagalog" ? phrase.tagalog : phrase.english;
}

function scrollBehavior(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

const STARTER_PHRASE: ChavacanoPhrase =
  CHAVACANO_PHRASES.find((phrase) => phrase.id === "market-how-much") ??
  CHAVACANO_FEATURED_PHRASES[0] ??
  CHAVACANO_PHRASES[0];

export function ChavacanoTranslator() {
  const [sourceLanguage, setSourceLanguage] =
    useState<ChavacanoSourceLanguage>("Tagalog");
  const [input, setInput] = useState("");
  const [aiResult, setAiResult] = useState<{
    input: string;
    result: ChavacanoTranslation;
  } | null>(null);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedChavacanoTranslation[]>([]);
  const [copied, setCopied] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showToLocal, setShowToLocal] = useState(false);

  const translatorRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const speech = useChavacanoSpeech();

  const remember = useCallback((result: ChavacanoTranslation) => {
    if (!result.chavacano) return;
    const next = saveTranslationToHistory({
      input: result.input,
      chavacano: result.chavacano,
      sourceLanguage: result.sourceLanguage,
    });
    setHistory(next);
  }, []);

  const handleFinalSpeech = useCallback(
    (text: string) => {
      setInput(text);
      setAiResult(null);
      setAiError(null);
      const next = translateToChavacano(text, sourceLanguage);
      if (next.chavacano) {
        remember(next);
        if (autoSpeak) speech.speak(next.chavacano);
      }
    },
    [autoSpeak, remember, sourceLanguage, speech],
  );

  const recognition = useSpeechRecognition({
    lang: (sourceLanguage === "Tagalog" ? "fil-PH" : "en-PH") as SpeechLanguage,
    onFinalResult: handleFinalSpeech,
  });

  const previewText = recognition.interim.trim() || input.trim();
  const localResult = useMemo(
    () => translateToChavacano(previewText, sourceLanguage),
    [previewText, sourceLanguage],
  );
  const displayResult =
    aiResult && aiResult.input === previewText ? aiResult.result : localResult;
  const hasInput = Boolean(previewText);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/translate", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { aiAvailable?: boolean }) => {
        if (!cancelled) setAiAvailable(Boolean(data.aiAvailable));
      })
      .catch(() => {
        if (!cancelled) setAiAvailable(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHistory(loadSavedTranslations());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scrollToTranslator = useCallback(() => {
    translatorRef.current?.scrollIntoView({
      behavior: scrollBehavior(),
      block: "start",
    });
  }, []);

  const handleSourceChange = (nextLanguage: ChavacanoSourceLanguage) => {
    if (nextLanguage === sourceLanguage) return;
    recognition.stop();
    speech.stop();
    setSourceLanguage(nextLanguage);
    setInput("");
    setAiResult(null);
    setAiError(null);
    setCopied(false);
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    setAiResult(null);
    setAiError(null);
    setCopied(false);
    if (recognition.listening) recognition.stop();
  };

  const handleUsePhrase = (phrase: ChavacanoPhrase) => {
    recognition.stop();
    speech.stop();
    setInput(sourceTextForPhrase(phrase, sourceLanguage));
    setAiResult(null);
    setAiError(null);
    setCopied(false);
    scrollToTranslator();
  };

  const handleSpeakPhrase = (phrase: ChavacanoPhrase) => {
    const sourceText = sourceTextForPhrase(phrase, sourceLanguage);
    setInput(sourceText);
    setAiResult(null);
    setAiError(null);
    speech.speak(phrase.chavacano);
    remember({
      input: sourceText,
      sourceLanguage,
      chavacano: phrase.chavacano,
      confidence: "high",
      method: "curated",
      phraseId: phrase.id,
      alternatives: [],
    });
  };

  const handleSpeakResult = () => {
    if (!displayResult.chavacano) return;
    speech.speak(displayResult.chavacano);
    remember(displayResult);
  };

  const handleCopy = async () => {
    if (!displayResult.chavacano) return;
    const parts = [
      displayResult.chavacano,
      displayResult.pronunciation
        ? `Say it: ${displayResult.pronunciation}`
        : "",
      displayResult.english ? `English: ${displayResult.english}` : "",
    ].filter(Boolean);
    const copiedOk = await copyToClipboard(parts.join("\n"));
    if (!copiedOk) return;

    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const handleShowToLocal = () => {
    if (!displayResult.chavacano) return;
    remember(displayResult);
    setShowToLocal(true);
  };

  const handleAskAi = async () => {
    const text = previewText.trim();
    if (!text || aiLoading) return;

    setAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, sourceLanguage }),
      });
      const data = (await response.json()) as ChavacanoTranslation & {
        error?: string;
      };
      if (!response.ok || data.error) {
        throw new Error(data.error ?? "AI assist failed.");
      }
      setAiResult({ input: text, result: data });
      remember(data);
      if (autoSpeak && data.chavacano) speech.speak(data.chavacano);
    } catch {
      setAiError(
        "Crabby AI could not improve that one right now. The offline draft above still works.",
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleRestoreHistory = (entry: SavedChavacanoTranslation) => {
    recognition.stop();
    speech.stop();
    setSourceLanguage(entry.sourceLanguage);
    setInput(entry.input);
    setAiResult(null);
    setAiError(null);
    setCopied(false);
    scrollToTranslator();
  };

  const handleClearHistory = () => {
    clearSavedTranslations();
    setHistory([]);
  };

  const handleClearInput = () => {
    setInput("");
    setAiResult(null);
    setAiError(null);
    setCopied(false);
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-crabby-cream text-crabby-red">
            <Mic className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-crabby-black">
              {recognition.supported ? "Live mic ready" : "Type or tap a card"}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {recognition.supported
                ? "Speak Tagalog or English and watch Chavacano appear."
                : "Live speech needs Chrome, Edge, or Android Chrome. Everything else still works."}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-crabby-cream text-crabby-green">
            <BookOpen className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-crabby-black">
              {CHAVACANO_PHRASES.length} curated phrases
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              Boats, markets, allergies, emergencies, and island days — ready
              to show.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-crabby-cream text-crabby-black">
            <WifiOff className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-crabby-black">
              Works without signal
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              The phrasebook and offline translator stay on your device.
              {aiAvailable ? " AI assist is optional." : ""}
            </p>
          </div>
        </div>
      </div>

      <div
        ref={translatorRef}
        className="scroll-mt-24 grid gap-6 lg:grid-cols-[1.02fr_0.98fr]"
      >
        <section className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-border bg-gradient-to-br from-crabby-cream/55 via-white to-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Languages className="h-4 w-4 text-crabby-red" />
                  <h2 className="text-lg font-extrabold tracking-tight text-crabby-black">
                    Speak. Translate. Show.
                  </h2>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Crabby listens in Tagalog or English, turns it into
                  Zamboangueño Chavacano, and speaks it back.
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-border bg-muted/50 p-1">
                {(["Tagalog", "English"] as const).map((language) => (
                  <button
                    key={language}
                    type="button"
                    onClick={() => handleSourceChange(language)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-bold transition-all",
                      sourceLanguage === language
                        ? "bg-white text-crabby-black shadow-sm"
                        : "text-muted-foreground hover:text-crabby-black",
                    )}
                    aria-pressed={sourceLanguage === language}
                  >
                    {language}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative flex flex-col items-center justify-center py-4">
              {recognition.listening ? (
                <>
                  <span
                    aria-hidden="true"
                    className="absolute h-36 w-36 animate-ping rounded-full bg-crabby-red/15"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute h-28 w-28 rounded-full bg-crabby-red/20"
                  />
                </>
              ) : null}

              <button
                type="button"
                onClick={recognition.toggle}
                disabled={!recognition.supported}
                aria-pressed={recognition.listening}
                aria-label={
                  recognition.listening
                    ? "Stop listening"
                    : "Start live speech translation"
                }
                title={
                  recognition.supported
                    ? recognition.listening
                      ? "Stop listening"
                      : "Tap to speak"
                    : "Live speech is not available in this browser"
                }
                className={cn(
                  "relative z-10 flex h-28 w-28 items-center justify-center rounded-full text-white shadow-lg transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-crabby-red/30",
                  recognition.listening
                    ? "bg-crabby-red shadow-[0_18px_40px_rgba(229,9,20,0.35)]"
                    : "bg-crabby-red hover:scale-[1.03] hover:shadow-xl active:scale-[0.98]",
                  !recognition.supported && "cursor-not-allowed opacity-55",
                )}
              >
                {recognition.listening ? (
                  <Square className="h-9 w-9 fill-current" />
                ) : (
                  <Mic className="h-10 w-10" />
                )}
              </button>

              <p className="mt-4 text-sm font-bold text-crabby-black">
                {recognition.listening
                  ? "Listening… tap to stop"
                  : recognition.supported
                    ? "Tap the mic to speak"
                    : "Live speech unavailable"}
              </p>
              <p className="mt-0.5 text-center text-xs text-muted-foreground">
                {recognition.listening
                  ? "Speak a short phrase. Your Chavacano updates live."
                  : recognition.supported
                    ? "Works best with one short sentence at a time."
                    : "Type below or tap a phrase card instead."}
              </p>
            </div>

            {recognition.error ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs leading-relaxed text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="flex-1">{recognition.error}</span>
                <button
                  type="button"
                  onClick={recognition.clearError}
                  className="rounded p-0.5 hover:bg-amber-100"
                  aria-label="Dismiss microphone message"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}

            {!recognition.supported ? (
              <div className="flex items-start gap-2 rounded-xl border border-border bg-white px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-crabby-green" />
                <span>
                  The live microphone uses your browser&apos;s speech
                  recognition. Chrome, Edge, and Android Chrome have the best
                  support.
                </span>
              </div>
            ) : null}

            {recognition.listening || recognition.interim ? (
              <div className="rounded-xl border border-crabby-red/20 bg-white/90 p-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-crabby-red uppercase">
                  <Waves className="h-3.5 w-3.5 animate-pulse" />
                  Hearing
                </div>
                <p className="mt-1 min-h-5 text-sm font-medium text-crabby-black">
                  {recognition.interim || "Say a short travel phrase…"}
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
            <label
              htmlFor="chavacano-input"
              className="text-[11px] font-bold tracking-[0.14em] text-crabby-black uppercase"
            >
              Or type in {sourceLanguage}
            </label>
            <div className="relative">
              <textarea
                id="chavacano-input"
                value={input}
                onChange={(event) => handleInputChange(event.target.value)}
                rows={3}
                maxLength={280}
                placeholder={
                  sourceLanguage === "Tagalog"
                    ? "Halimbawa: Saan ang bangka papuntang Sta. Cruz Island?"
                    : "Example: Where is the boat to Sta. Cruz Island?"
                }
                className="w-full resize-none rounded-2xl border border-border bg-background px-4 py-3 pr-11 text-base leading-relaxed text-crabby-black shadow-xs transition-colors placeholder:text-muted-foreground/70 focus:border-crabby-red focus:outline-none focus:ring-2 focus:ring-crabby-red/15"
              />
              {input ? (
                <button
                  type="button"
                  onClick={handleClearInput}
                  className="absolute top-3 right-3 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-crabby-black"
                  aria-label="Clear the phrase"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(event) => setAutoSpeak(event.target.checked)}
                  className="h-3.5 w-3.5 accent-crabby-red"
                />
                Auto-speak the finished translation
              </label>
              <span className="text-[11px] text-muted-foreground">
                {input.length}/280
              </span>
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-4">
              <span className="text-[11px] font-bold tracking-[0.14em] text-crabby-black uppercase">
                Try
              </span>
              {CHAVACANO_FEATURED_PHRASES.slice(0, 6).map((phrase) => (
                <button
                  key={phrase.id}
                  type="button"
                  onClick={() => handleUsePhrase(phrase)}
                  className="rounded-full border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-crabby-black transition-colors hover:border-crabby-green hover:bg-crabby-cream/60"
                >
                  {phrase.chavacano}
                </button>
              ))}
            </div>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Your mic audio is handled by your browser&apos;s speech service.
              Crabby only sends typed text to AI if you tap
              <span className="font-semibold text-crabby-black">
                {" "}
                Improve with AI
              </span>
              .
            </p>
          </div>
        </section>

        <div className="flex flex-col gap-4">
          {hasInput ? (
            <TranslationResult
              result={displayResult}
              aiAvailable={aiAvailable}
              aiLoading={aiLoading}
              copied={copied}
              speechSupported={speech.supported}
              speaking={speech.speaking}
              onSpeak={handleSpeakResult}
              onStopSpeaking={speech.stop}
              onShowToLocal={handleShowToLocal}
              onCopy={handleCopy}
              onAskAi={handleAskAi}
            />
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-3xl border border-dashed border-crabby-green/40 bg-gradient-to-b from-crabby-cream/40 to-white p-8 text-center shadow-xs">
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-crabby-cream blur-2xl"
                />
                <CrabbyMascot size="md" animate className="relative" />
              </div>
              <p className="mt-5 text-lg font-extrabold text-crabby-black">
                Your Chavacano will appear here.
              </p>
              <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted-foreground">
                Tap the mic, type a sentence, or pick a card below. Then show
                the big screen to a local.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleUsePhrase(STARTER_PHRASE)}
                className="mt-5 gap-1.5 border-crabby-green/40"
              >
                <Sparkles className="h-4 w-4 text-crabby-green" />
                Try “{STARTER_PHRASE.chavacano}”
              </Button>
            </div>
          )}

          {aiError ? (
            <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{aiError}</span>
            </div>
          ) : null}

          {history.length > 0 ? (
            <div className="rounded-2xl border border-border bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-crabby-black">
                  <Clock3 className="h-4 w-4 text-crabby-green" />
                  Recent phrases
                </h3>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-crabby-black"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear
                </button>
              </div>
              <ul className="mt-2 divide-y divide-border">
                {history.slice(0, 5).map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center gap-2 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleRestoreHistory(entry)}
                      className="min-w-0 flex-1 rounded-lg text-left transition-colors hover:text-crabby-red"
                    >
                      <p className="truncate text-sm font-semibold text-crabby-black">
                        {entry.chavacano}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {entry.input}
                      </p>
                    </button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => speech.speak(entry.chavacano)}
                      disabled={!speech.supported}
                      aria-label={`Play ${entry.chavacano}`}
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <PhrasebookPanel
        speechSupported={speech.supported}
        onUsePhrase={handleUsePhrase}
        onSpeakPhrase={handleSpeakPhrase}
      />

      <div className="rounded-2xl border border-crabby-green/30 bg-crabby-cream/35 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-crabby-green" />
          <div>
            <p className="text-sm font-bold text-crabby-black">
              A quick honesty note about translation
            </p>
            <p className="mt-1 max-w-4xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Curated cards are hand-checked traveler phrases, but Chavacano
              spelling and local usage vary. Pattern and word-by-word drafts can
              miss nuance, and AI drafts are not reviewed by a human. For
              medical, legal, or safety conversations, please use a human
              interpreter or ask a local tourism officer. Phrase list adapted
              from{" "}
              <a
                href="https://en.wikivoyage.org/wiki/Chavacano_phrasebook"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-crabby-red hover:underline"
              >
                Wikivoyage&apos;s Chavacano phrasebook
              </a>{" "}
              (CC BY-SA 4.0).
            </p>
          </div>
        </div>
      </div>

      <ShowToLocal
        open={showToLocal}
        phrase={displayResult.chavacano}
        pronunciation={displayResult.pronunciation}
        sourceText={displayResult.english ?? displayResult.input}
        onClose={() => setShowToLocal(false)}
        onSpeak={() => speech.speak(displayResult.chavacano)}
      />
    </div>
  );
}
