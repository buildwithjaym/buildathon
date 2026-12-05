"use client";

import {
  AlertTriangle,
  Check,
  Copy,
  Loader2,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChavacanoTranslation } from "@/types/chavacano";

interface TranslationResultProps {
  result: ChavacanoTranslation;
  aiAvailable: boolean;
  aiLoading: boolean;
  copied: boolean;
  speechSupported: boolean;
  speaking: boolean;
  onSpeak: () => void;
  onStopSpeaking: () => void;
  onShowToLocal: () => void;
  onCopy: () => void;
  onAskAi: () => void;
}

const METHOD_LABEL: Record<ChavacanoTranslation["method"], string> = {
  curated: "Curated phrasebook",
  pattern: "Pattern draft",
  dictionary: "Word-by-word draft",
  ai: "Crabby AI draft",
  none: "No offline match",
};

function confidenceBadge(result: ChavacanoTranslation) {
  if (result.confidence === "high") {
    return (
      <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-800">
        <ShieldCheck className="mr-1 h-3 w-3" />
        Curated
      </Badge>
    );
  }
  if (result.confidence === "medium") {
    return (
      <Badge className="border border-amber-200 bg-amber-50 text-amber-900">
        <Sparkles className="mr-1 h-3 w-3" />
        {result.method === "ai" ? "AI-assisted" : "Draft"}
      </Badge>
    );
  }
  return (
    <Badge className="border border-rose-200 bg-rose-50 text-rose-800">
      <AlertTriangle className="mr-1 h-3 w-3" />
      Check with a local
    </Badge>
  );
}

export function TranslationResult({
  result,
  aiAvailable,
  aiLoading,
  copied,
  speechSupported,
  speaking,
  onSpeak,
  onStopSpeaking,
  onShowToLocal,
  onCopy,
  onAskAi,
}: TranslationResultProps) {
  const canShow = Boolean(result.chavacano);
  const showAiButton =
    aiAvailable && result.method !== "curated" && result.method !== "ai";
  const isLowConfidence = result.confidence === "low";

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-sm animate-in fade-in-0 slide-in-from-bottom-1 duration-300">
      <div className="vinta-stripe h-1 w-full" aria-hidden="true" />

      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="bg-crabby-cream text-crabby-black">Chavacano</Badge>
          {confidenceBadge(result)}
          <span className="text-[11px] font-medium text-muted-foreground">
            {METHOD_LABEL[result.method]}
          </span>
        </div>

        <div aria-live="polite" className="space-y-3">
          {canShow ? (
            <>
              <p className="text-2xl leading-tight font-extrabold tracking-tight text-crabby-black sm:text-3xl lg:text-[2.1rem]">
                {result.chavacano}
              </p>
              {result.pronunciation ? (
                <p className="text-sm font-medium tracking-wide text-crabby-green">
                  say it: {result.pronunciation}
                </p>
              ) : null}
              {result.english ? (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {result.english}
                </p>
              ) : null}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-5 text-sm text-muted-foreground">
              No safe offline translation yet. Try a shorter phrase or pick a
              curated card below.
            </div>
          )}
        </div>

        {result.note ? (
          <div
            className={cn(
              "flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs leading-relaxed",
              isLowConfidence
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-border bg-muted/40 text-muted-foreground",
            )}
          >
            {isLowConfidence ? (
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crabby-green" />
            )}
            <span>{result.note}</span>
          </div>
        ) : null}

        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <Button
            type="button"
            onClick={speaking ? onStopSpeaking : onSpeak}
            disabled={!canShow || !speechSupported}
            className="gap-1.5 bg-crabby-red text-white hover:bg-crabby-red/90"
            title={
              speechSupported
                ? "Play the Chavacano phrase aloud"
                : "Speech output is not available in this browser"
            }
          >
            {speaking ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
            {speaking ? "Stop" : "Play aloud"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onShowToLocal}
            disabled={!canShow}
            className="gap-1.5"
          >
            <Maximize2 className="h-4 w-4" />
            Show to local
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onCopy}
            disabled={!canShow}
            className="gap-1.5"
          >
            {copied ? (
              <Check className="h-4 w-4 text-crabby-green" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy"}
          </Button>

          {showAiButton ? (
            <Button
              type="button"
              variant="outline"
              onClick={onAskAi}
              disabled={aiLoading || !canShow}
              className="gap-1.5 border-crabby-green/40 text-crabby-black"
            >
              {aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4 text-crabby-green" />
              )}
              {aiLoading ? "Asking Crabby AI…" : "Improve with AI"}
            </Button>
          ) : null}
        </div>

        {!speechSupported ? (
          <p className="text-[11px] text-muted-foreground">
            Audio playback is not available in this browser. The text card
            still works for showing to a local.
          </p>
        ) : null}
      </div>
    </div>
  );
}
