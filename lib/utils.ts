export { cn } from "cn";
import type { TripPreferences } from "@/types/trip";

export function formatPHP(amount: number): string {
  const rounded = Math.round(amount);
  return `₱${rounded.toLocaleString("en-PH")}`;
}

export function getBudgetTotals(prefs: Pick<TripPreferences, "budgetMode" | "budgetAmount" | "travelers">): {
  totalGroupBudget: number;
  perPersonBudget: number;
} {
  const travelers = Math.max(1, prefs.travelers || 1);
  const amount = Math.max(0, prefs.budgetAmount || 0);

  if (prefs.budgetMode === "per_person") {
    return {
      totalGroupBudget: amount * travelers,
      perPersonBudget: amount,
    };
  }

  return {
    totalGroupBudget: amount,
    perPersonBudget: Math.round(amount / travelers),
  };
}

export function getDefaultPresetPreferences(preset: "solo" | "barkada"): TripPreferences {
  if (preset === "solo") {
    return {
      destination: "Zamboanga City",
      durationDays: 1,
      travelers: 1,
      travelerPreset: "solo",
      budgetMode: "total",
      budgetTier: "backpacking",
      budgetAmount: 1000,
      interests: ["History and Culture", "Food Trip"],
      services: [
        "Tourist Attractions",
        "Transportation Guide",
        "Restaurants and Food",
      ],
      allergies: [],
      customAllergy: "",
      dietaryPreference: "No Specific Preference",
    };
  }

  return {
    destination: "Zamboanga City",
    durationDays: 2,
    travelers: 5,
    travelerPreset: "barkada",
    budgetMode: "total",
    budgetTier: "moderate",
    budgetAmount: 4000,
    interests: ["Beach and Island", "Food Trip", "Nature and Adventure"],
    services: [
      "Tourist Attractions",
      "Transportation Guide",
      "Restaurants and Food",
      "Activities and Experiences",
    ],
    allergies: [],
    customAllergy: "",
    dietaryPreference: "No Specific Preference",
  };
}
