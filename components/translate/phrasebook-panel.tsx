"use client";

import { useMemo, useState } from "react";
import type { ComponentType } from "react";
import {
  ArrowRight,
  Compass,
  LayoutGrid,
  Search,
  ShieldAlert,
  Ship,
  ShoppingBasket,
  Smile,
  Sparkles,
  Sun,
  UtensilsCrossed,
  Volume2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CHAVACANO_CATEGORIES,
  CHAVACANO_CATEGORY_MAP,
  searchChavacanoPhrases,
} from "@/lib/chavacano";
import { cn } from "@/lib/utils";
import type {
  ChavacanoCategory,
  ChavacanoPhrase,
} from "@/types/chavacano";

interface PhrasebookPanelProps {
  speechSupported: boolean;
  onUsePhrase: (phrase: ChavacanoPhrase) => void;
  onSpeakPhrase: (phrase: ChavacanoPhrase) => void;
}

const CATEGORY_ICONS: Record<
  ChavacanoCategory,
  ComponentType<{ className?: string }>
> = {
  essentials: Sparkles,
  greetings: Smile,
  directions: Compass,
  transport: Ship,
  market: ShoppingBasket,
  food: UtensilsCrossed,
  emergency: ShieldAlert,
  island: Sun,
};

function PhraseCard({
  phrase,
  speechSupported,
  onUsePhrase,
  onSpeakPhrase,
}: {
  phrase: ChavacanoPhrase;
  speechSupported: boolean;
  onUsePhrase: (phrase: ChavacanoPhrase) => void;
  onSpeakPhrase: (phrase: ChavacanoPhrase) => void;
}) {
  const category = CHAVACANO_CATEGORY_MAP.get(phrase.category);

  return (
    <article className="group flex flex-col gap-3 rounded-2xl border border-border bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-crabby-green/45 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold tracking-[0.14em] text-crabby-green uppercase">
          {category?.label ?? phrase.category}
        </span>
        {phrase.featured ? (
          <Badge
            variant="secondary"
            className="h-4 bg-crabby-cream px-1.5 text-[9px] text-crabby-black"
          >
            <Sparkles className="mr-0.5 h-2.5 w-2.5 text-crabby-red" />
            Popular
          </Badge>
        ) : null}
      </div>

      <div>
        <p className="text-lg leading-snug font-extrabold text-crabby-black">
          {phrase.chavacano}
        </p>
        {phrase.pronunciation ? (
          <p className="mt-0.5 text-xs font-medium tracking-wide text-crabby-green">
            {phrase.pronunciation}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
        <p>
          <span className="mr-1 inline-flex rounded bg-crabby-cream/80 px-1 py-0.5 text-[9px] font-bold text-crabby-black">
            TL
          </span>
          {phrase.tagalog}
        </p>
        <p>
          <span className="mr-1 inline-flex rounded bg-muted px-1 py-0.5 text-[9px] font-bold text-crabby-black">
            EN
          </span>
          {phrase.english}
        </p>
      </div>

      {phrase.note ? (
        <p className="rounded-lg bg-muted/50 px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
          {phrase.note}
        </p>
      ) : null}

      <div className="mt-auto flex items-center gap-1.5 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onUsePhrase(phrase)}
          className="gap-1"
        >
          Use
          <ArrowRight className="h-3 w-3" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onSpeakPhrase(phrase)}
          disabled={!speechSupported}
          aria-label={`Play ${phrase.chavacano}`}
          title={
            speechSupported
              ? "Play this phrase aloud"
              : "Speech playback is not available in this browser"
          }
        >
          <Volume2 className="h-3.5 w-3.5" />
        </Button>
        <span className="ml-auto text-[9px] font-medium tracking-wide text-muted-foreground/70 uppercase">
          {phrase.source === "wikivoyage" ? "Phrasebook" : "Travel line"}
        </span>
      </div>
    </article>
  );
}

export function PhrasebookPanel({
  speechSupported,
  onUsePhrase,
  onSpeakPhrase,
}: PhrasebookPanelProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ChavacanoCategory | "all">("all");

  const phrases = useMemo(
    () => searchChavacanoPhrases(query, category),
    [category, query],
  );

  return (
    <section id="phrasebook" className="scroll-mt-24 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-crabby-cream text-crabby-black">
              <Sparkles className="mr-1 h-3 w-3 text-crabby-red" />
              Offline phrasebook
            </Badge>
            <span className="text-xs font-semibold text-muted-foreground">
              {phrases.length} of {category === "all" ? "all" : "category"} cards
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-crabby-black sm:text-3xl">
            Tap a card. Show it. Say it.
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Hand-curated traveler phrases that work with no signal. Tap
            <span className="font-semibold text-crabby-black"> Use</span> to
            translate and speak, or the speaker to hear it directly.
          </p>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search banyo, boat, allergy…"
            aria-label="Search the Chavacano phrasebook"
            className="h-10 bg-white pl-9"
          />
        </div>
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
            category === "all"
              ? "border-crabby-red bg-crabby-red text-white"
              : "border-border bg-white text-crabby-black hover:bg-crabby-cream/50",
          )}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          All
        </button>
        {CHAVACANO_CATEGORIES.map((entry) => {
          const Icon = CATEGORY_ICONS[entry.id];
          const active = category === entry.id;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setCategory(entry.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-crabby-red bg-crabby-red text-white"
                  : "border-border bg-white text-crabby-black hover:bg-crabby-cream/50",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {entry.label}
            </button>
          );
        })}
      </div>

      {phrases.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {phrases.map((phrase) => (
            <PhraseCard
              key={phrase.id}
              phrase={phrase}
              speechSupported={speechSupported}
              onUsePhrase={onUsePhrase}
              onSpeakPhrase={onSpeakPhrase}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-white/70 px-6 py-12 text-center">
          <p className="text-sm font-semibold text-crabby-black">
            No phrase matches “{query}”.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try “banyo,” “bangka,” “magkano,” or clear the search.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4"
          >
            Clear filters
          </Button>
        </div>
      )}
    </section>
  );
}
