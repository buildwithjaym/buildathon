"use client";

import { Info, Minus, Plus, User, Users, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { TravelerPreset } from "@/types/trip";

interface TravelerSelectorProps {
  travelers: number;
  preset: TravelerPreset;
  onChange: (travelers: number, preset: TravelerPreset) => void;
}

const PRESET_CARDS: Array<{
  id: TravelerPreset;
  label: string;
  subtitle: string;
  count: number;
  icon: typeof User;
}> = [
  { id: "solo", label: "Solo", subtitle: "1 traveler", count: 1, icon: User },
  { id: "couple", label: "Couple", subtitle: "2 travelers", count: 2, icon: Users },
  { id: "barkada", label: "Barkada", subtitle: "5 travelers", count: 5, icon: UsersRound },
  { id: "group", label: "Group", subtitle: "8+ travelers", count: 8, icon: UsersRound },
];

function inferPresetFromCount(count: number): TravelerPreset {
  if (count <= 1) return "solo";
  if (count === 2) return "couple";
  if (count <= 5) return "barkada";
  return "group";
}

export function TravelerSelector({
  travelers,
  preset,
  onChange,
}: TravelerSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {PRESET_CARDS.map((card) => {
          const active = preset === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onChange(card.count, card.id)}
              className={cn(
                "flex flex-col items-start rounded-xl border p-3.5 text-left transition-all",
                active
                  ? "border-crabby-red bg-crabby-cream/55 ring-2 ring-crabby-red/20"
                  : "border-border bg-white hover:border-crabby-green/50 hover:bg-muted/30",
              )}
            >
              <card.icon
                className={cn(
                  "h-5 w-5",
                  active ? "text-crabby-red" : "text-crabby-green",
                )}
              />
              <span className="mt-2 text-sm font-bold text-crabby-black">
                {card.label}
              </span>
              <span className="text-xs text-muted-foreground">
                {card.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/25 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-crabby-black">
            Exact Traveler Count
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5 shrink-0 text-crabby-green" />
            Group size affects shared boat and transportation costs.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => {
              const next = Math.max(1, travelers - 1);
              onChange(next, inferPresetFromCount(next));
            }}
            disabled={travelers <= 1}
            aria-label="Decrease travelers"
          >
            <Minus className="h-4 w-4" />
          </Button>

          <span
            data-testid="traveler-count"
            className="min-w-12 text-center font-mono text-lg font-extrabold text-crabby-black"
          >
            {travelers}
          </span>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => {
              const next = Math.min(30, travelers + 1);
              onChange(next, inferPresetFromCount(next));
            }}
            aria-label="Increase travelers"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
