"use client";

import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { cn, formatPHP, getBudgetTotals } from "@/lib/utils";
import type { BudgetMode, BudgetTier } from "@/types/trip";

interface BudgetSliderProps {
  budgetMode: BudgetMode;
  budgetTier: BudgetTier;
  budgetAmount: number;
  travelers: number;
  onChange: (next: {
    budgetMode: BudgetMode;
    budgetTier: BudgetTier;
    budgetAmount: number;
  }) => void;
}

const TIER_PRESETS: Array<{
  id: BudgetTier;
  label: string;
  perPersonPerDayHint: number;
  description: string;
}> = [
  {
    id: "backpacking",
    label: "Backpacking",
    perPersonPerDayHint: 1000,
    description: "Jeepneys, satti, free heritage sites",
  },
  {
    id: "moderate",
    label: "Moderate",
    perPersonPerDayHint: 2500,
    description: "Shared boats, local eats, city rides",
  },
  {
    id: "comfort",
    label: "Comfort",
    perPersonPerDayHint: 5000,
    description: "Private charters, seafood platters, hotels",
  },
  {
    id: "custom",
    label: "Custom Budget",
    perPersonPerDayHint: 0,
    description: "Set your exact peso limit below",
  },
];

export function BudgetSlider({
  budgetMode,
  budgetTier,
  budgetAmount,
  travelers,
  onChange,
}: BudgetSliderProps) {
  const { totalGroupBudget, perPersonBudget } = getBudgetTotals({
    budgetMode,
    budgetAmount,
    travelers,
  });

  const handleModeSwitch = (mode: BudgetMode) => {
    if (mode === budgetMode) return;
    const convertedAmount =
      mode === "per_person"
        ? Math.max(500, Math.round(totalGroupBudget / Math.max(1, travelers)))
        : Math.min(100000, Math.max(500, perPersonBudget * Math.max(1, travelers)));
    onChange({
      budgetMode: mode,
      budgetTier,
      budgetAmount: convertedAmount,
    });
  };

  const handleTierSelect = (tier: BudgetTier) => {
    if (tier === "custom") {
      onChange({ budgetMode, budgetTier: tier, budgetAmount });
      return;
    }
    const base = TIER_PRESETS.find((t) => t.id === tier)?.perPersonPerDayHint ?? 1500;
    const nextAmount =
      budgetMode === "per_person"
        ? base
        : Math.min(100000, Math.max(500, base * Math.max(1, travelers)));
    onChange({
      budgetMode,
      budgetTier: tier,
      budgetAmount: nextAmount,
    });
  };

  return (
    <div className="space-y-5">
      {/* Segmented control */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Budget calculation mode"
          className="inline-flex w-full rounded-xl border border-border bg-muted/50 p-1 sm:w-auto"
        >
          <button
            type="button"
            onClick={() => handleModeSwitch("total")}
            className={cn(
              "flex-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:flex-initial",
              budgetMode === "total"
                ? "bg-white text-crabby-black shadow-xs"
                : "text-muted-foreground hover:text-crabby-black",
            )}
          >
            Total Group Budget
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch("per_person")}
            className={cn(
              "flex-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:flex-initial",
              budgetMode === "per_person"
                ? "bg-white text-crabby-black shadow-xs"
                : "text-muted-foreground hover:text-crabby-black",
            )}
          >
            Budget Per Person
          </button>
        </div>

        <div className="rounded-xl bg-crabby-cream/70 px-4 py-2 text-right">
          <p className="text-[11px] font-semibold text-muted-foreground uppercase">
            Effective Total ({travelers} pax)
          </p>
          <p className="font-mono text-base font-extrabold text-crabby-red">
            {formatPHP(totalGroupBudget)}{" "}
            <span className="text-xs font-semibold text-crabby-black">
              ({formatPHP(perPersonBudget)}/pax)
            </span>
          </p>
        </div>
      </div>

      {/* Tier cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TIER_PRESETS.map((tier) => {
          const active = budgetTier === tier.id;
          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => handleTierSelect(tier.id)}
              className={cn(
                "flex flex-col rounded-xl border p-3 text-left transition-all",
                active
                  ? "border-crabby-red bg-crabby-cream/55 ring-2 ring-crabby-red/20"
                  : "border-border bg-white hover:border-crabby-green/50",
              )}
            >
              <span className="text-sm font-bold text-crabby-black">
                {tier.label}
              </span>
              <span className="mt-1 text-[11px] leading-snug text-muted-foreground">
                {tier.description}
              </span>
            </button>
          );
        })}
      </div>

      {/* Slider & manual input */}
      <div className="space-y-3 rounded-xl border border-border bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label
            htmlFor="budget-numeric-input"
            className="text-sm font-semibold text-crabby-black"
          >
            {budgetMode === "per_person"
              ? "Per-Person Budget (PHP)"
              : "Total Group Budget (PHP)"}
          </label>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-muted-foreground">
              ₱
            </span>
            <Input
              id="budget-numeric-input"
              type="number"
              min={500}
              max={100000}
              step={100}
              value={budgetAmount}
              onChange={(e) => {
                const raw = Number(e.target.value);
                const clamped = Number.isNaN(raw)
                  ? 500
                  : Math.max(0, Math.min(100000, raw));
                onChange({
                  budgetMode,
                  budgetTier: "custom",
                  budgetAmount: clamped,
                });
              }}
              className="h-9 w-32 font-mono font-bold"
            />
          </div>
        </div>

        <Slider
          min={500}
          max={100000}
          step={100}
          value={[Math.min(100000, Math.max(500, budgetAmount))]}
          onValueChange={(val) => {
            const nextVal = Array.isArray(val) ? val[0] : val;
            onChange({
              budgetMode,
              budgetTier: "custom",
              budgetAmount: Number(nextVal),
            });
          }}
          aria-label="Budget slider in Philippine Pesos"
        />

        <div className="flex justify-between font-mono text-[11px] text-muted-foreground">
          <span>₱500</span>
          <span>₱25,000</span>
          <span>₱50,000</span>
          <span>₱100,000</span>
        </div>
      </div>
    </div>
  );
}
