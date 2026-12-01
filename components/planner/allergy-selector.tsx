"use client";

import { useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Allergen, DietaryPreference } from "@/types/trip";

interface AllergySelectorProps {
  allergies: Allergen[];
  customAllergy: string;
  dietaryPreference: DietaryPreference;
  onChange: (next: {
    allergies: Allergen[];
    customAllergy: string;
    dietaryPreference: DietaryPreference;
  }) => void;
}

const ALLERGEN_OPTIONS: Allergen[] = [
  "Peanuts",
  "Tree Nuts",
  "Shellfish",
  "Fish",
  "Dairy",
  "Eggs",
  "Soy",
  "Wheat/Gluten",
];

const DIETARY_OPTIONS: DietaryPreference[] = [
  "No Specific Preference",
  "Halal",
  "Vegetarian",
  "Vegan",
  "Pescatarian",
];

export function AllergySelector({
  allergies,
  customAllergy,
  dietaryPreference,
  onChange,
}: AllergySelectorProps) {
  const [expanded, setExpanded] = useState(
    allergies.length > 0 ||
      customAllergy.trim().length > 0 ||
      dietaryPreference !== "No Specific Preference",
  );

  const toggleAllergen = (allergen: Allergen) => {
    const next = allergies.includes(allergen)
      ? allergies.filter((a) => a !== allergen)
      : [...allergies, allergen];
    onChange({ allergies: next, customAllergy, dietaryPreference });
  };

  return (
    <div className="rounded-2xl border border-border bg-white">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between px-4 py-3.5 text-left"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-crabby-green" />
          <div>
            <p className="text-sm font-bold text-crabby-black">
              Food Allergies & Dietary Preferences (Optional)
            </p>
            <p className="text-xs text-muted-foreground">
              {allergies.length > 0 ||
              customAllergy.trim() ||
              dietaryPreference !== "No Specific Preference"
                ? `Active: ${[
                    ...allergies,
                    ...(customAllergy.trim() ? [customAllergy.trim()] : []),
                    ...(dietaryPreference !== "No Specific Preference"
                      ? [dietaryPreference]
                      : []),
                  ].join(", ")}`
                : "Exclude confirmed allergens like shellfish, peanuts, or dairy"}
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-border p-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-wide text-crabby-black uppercase">
              Food Allergies (Hard Exclusion for Confirmed Matches)
            </p>
            <div className="flex flex-wrap gap-2">
              {ALLERGEN_OPTIONS.map((allergen) => {
                const active = allergies.includes(allergen);
                return (
                  <button
                    key={allergen}
                    type="button"
                    onClick={() => toggleAllergen(allergen)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      active
                        ? "border-crabby-red bg-crabby-red text-white"
                        : "border-border bg-muted/40 text-crabby-black hover:bg-crabby-cream",
                    )}
                  >
                    {allergen}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-allergy-input"
              className="mb-1.5 block text-xs font-bold tracking-wide text-crabby-black uppercase"
            >
              Custom Allergy
            </label>
            <Input
              id="custom-allergy-input"
              value={customAllergy}
              onChange={(e) =>
                onChange({
                  allergies,
                  customAllergy: e.target.value,
                  dietaryPreference,
                })
              }
              placeholder="e.g., squid, sesame, coconut..."
              className="bg-background"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-bold tracking-wide text-crabby-black uppercase">
              Dietary Preference
            </p>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((diet) => {
                const active = dietaryPreference === diet;
                return (
                  <button
                    key={diet}
                    type="button"
                    onClick={() =>
                      onChange({
                        allergies,
                        customAllergy,
                        dietaryPreference: diet,
                      })
                    }
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      active
                        ? "border-crabby-green bg-crabby-green text-white"
                        : "border-border bg-white text-crabby-black hover:bg-muted",
                    )}
                  >
                    {diet}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed">
              Crabby excludes dishes with confirmed allergen matches. Local
              eateries with unverified ingredient or cross-contact details are
              flagged so you can verify directly with staff before ordering.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
