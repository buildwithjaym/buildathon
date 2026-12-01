"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Lightbulb, X } from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { Button } from "@/components/ui/button";
import { generateContextualTips } from "@/lib/travel-tips";
import { cn } from "@/lib/utils";
import type { BudgetSummary, ItineraryItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

interface CrabbyAssistantProps {
  prefs?: TripPreferences | null;
  itinerary?: ItineraryItem[];
  budget?: BudgetSummary | null;
  selectedDestinationId?: string | null;
  className?: string;
}

export function CrabbyAssistant({
  prefs,
  itinerary,
  budget,
  selectedDestinationId,
  className,
}: CrabbyAssistantProps) {
  const [open, setOpen] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const tips = useMemo(
    () =>
      generateContextualTips({
        prefs,
        itinerary,
        budget,
        selectedDestinationId,
      }),
    [prefs, itinerary, budget, selectedDestinationId],
  );

  const safeIndex = tipIndex % Math.max(1, tips.length);
  const currentTip = tips[safeIndex];

  return (
    <div
      className={cn(
        "fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2",
        className,
      )}
    >
      {open && currentTip && (
        <div
          role="dialog"
          aria-label="Crabby contextual travel tips"
          className="w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-border bg-white p-4 shadow-xl animate-in fade-in-0 slide-in-from-bottom-2 duration-200"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CrabbyMascot size="xs" />
              <div>
                <p className="text-xs font-bold tracking-wide text-crabby-red uppercase">
                  Crabby Tip
                </p>
                <p className="text-sm font-semibold text-crabby-black">
                  {currentTip.title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Crabby tips"
              className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 rounded-xl bg-crabby-cream/60 p-3 text-xs leading-relaxed text-crabby-black">
            {currentTip.message}
          </p>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] text-muted-foreground">
              Tip {safeIndex + 1} of {tips.length} • Rule-based guide
            </span>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() =>
                  setTipIndex((i) => (i - 1 + tips.length) % tips.length)
                }
                aria-label="Previous tip"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                onClick={() => setTipIndex((i) => (i + 1) % tips.length)}
                aria-label="Next tip"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex items-center gap-2 rounded-full border border-crabby-red/25 bg-white py-1.5 pr-3.5 pl-2 shadow-lg transition-all hover:border-crabby-red hover:shadow-xl focus-visible:ring-2 focus-visible:ring-crabby-red"
        aria-expanded={open}
        aria-label="Toggle Crabby travel tips"
      >
        <CrabbyMascot size="xs" className="transition-transform group-hover:scale-105" />
        <span className="flex items-center gap-1.5 text-xs font-semibold text-crabby-black">
          <Lightbulb className="h-3.5 w-3.5 text-crabby-red" />
          Crabby Tips
        </span>
      </button>
    </div>
  );
}
