"use client";

import {
  Droplets,
  HeartHandshake,
  Landmark,
  Palmtree,
  Sparkles,
  Trees,
  Utensils,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TravelInterest } from "@/types/trip";

interface InterestSelectorProps {
  selected: TravelInterest[];
  onChange: (next: TravelInterest[]) => void;
}

const INTEREST_OPTIONS: Array<{
  id: TravelInterest;
  icon: typeof Palmtree;
  hint: string;
}> = [
  { id: "Beach and Island", icon: Palmtree, hint: "Pink Beach, Once Islas" },
  { id: "History and Culture", icon: Landmark, hint: "Fort Pilar, Yakan weaving" },
  { id: "Food Trip", icon: Utensils, hint: "Satti, Curacha, Knickerbocker" },
  { id: "Nature and Adventure", icon: Trees, hint: "Pasonanca, outdoor trails" },
  { id: "Waterfalls", icon: Droplets, hint: "Merloquet Falls cascade" },
  { id: "Local Experiences", icon: Sparkles, hint: "Paseo sunsets, artisans" },
  {
    id: "Family-Friendly Activities",
    icon: HeartHandshake,
    hint: "Parks, easy walks, picnic spots",
  },
];

export function InterestSelector({ selected, onChange }: InterestSelectorProps) {
  const toggleInterest = (interest: TravelInterest) => {
    if (selected.includes(interest)) {
      onChange(selected.filter((item) => item !== interest));
    } else {
      onChange([...selected, interest]);
    }
  };

  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      {INTEREST_OPTIONS.map((item) => {
        const active = selected.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => toggleInterest(item.id)}
            aria-pressed={active}
            className={cn(
              "flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all",
              active
                ? "border-crabby-red bg-crabby-cream/65 ring-2 ring-crabby-red/20"
                : "border-border bg-white hover:border-crabby-green/50 hover:bg-muted/25",
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                active
                  ? "bg-crabby-red text-white"
                  : "bg-crabby-cream text-crabby-green",
              )}
            >
              <item.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-crabby-black">{item.id}</p>
              <p className="truncate text-xs text-muted-foreground">
                {item.hint}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
