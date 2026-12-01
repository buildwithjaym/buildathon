import { formatPHP, getBudgetTotals } from "@/lib/utils";
import type { BudgetSummary, ItineraryItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

export interface ContextualTip {
  id: string;
  title: string;
  message: string;
  category: "budget" | "transport" | "island" | "food" | "general";
}

export function generateContextualTips(params: {
  prefs?: TripPreferences | null;
  itinerary?: ItineraryItem[];
  budget?: BudgetSummary | null;
  selectedDestinationId?: string | null;
}): ContextualTip[] {
  const { prefs, itinerary = [], budget, selectedDestinationId } = params;
  const tips: ContextualTip[] = [];

  if (selectedDestinationId === "sta-cruz-island" || itinerary.some((i) => i.destinationId === "sta-cruz-island")) {
    tips.push({
      id: "tip-pink-beach",
      title: "Pink Beach Registration",
      message:
        "Planning to visit Pink Beach? Confirm registration requirements, boat arrangements, and operating schedules at Paseo del Mar before departing.",
      category: "island",
    });
  }

  if (selectedDestinationId === "once-islas" || itinerary.some((i) => i.destinationId === "once-islas")) {
    tips.push({
      id: "tip-once-islas",
      title: "Once Islas Coordination",
      message:
        "Coordinate boat capacity and Panubigan registration ahead of time, and pack drinking water and dry bags for island stops.",
      category: "island",
    });
  }

  if (selectedDestinationId === "merloquet-falls" || itinerary.some((i) => i.destinationId === "merloquet-falls")) {
    tips.push({
      id: "tip-merloquet",
      title: "Merloquet Falls Transit",
      message:
        "Leave early for Merloquet Falls! Combine the ~₱80 Sibulao bus with a negotiated roundtrip habal-habal (~₱300–₱500) and confirm your afternoon return bus.",
      category: "transport",
    });
  }

  if (prefs) {
    const { totalGroupBudget } = getBudgetTotals(prefs);

    if (prefs.travelers >= 4) {
      tips.push({
        id: "tip-group-boat",
        title: "Group Boat Savings",
        message: `Traveling with ${prefs.travelers} people? Sharing a boat (up to 9–10 passengers) drops the per-person island fare dramatically compared to going solo.`,
        category: "budget",
      });
    }

    if (prefs.travelers >= 3 && prefs.travelers <= 4) {
      tips.push({
        id: "tip-pakyaw",
        title: "Compare Jeepney vs. Pakyaw",
        message:
          "With 3–4 travelers, compare paying ~₱15/person on a jeepney against chartering a 'pakyaw' tricycle (~₱100–₱150) for door-to-door stops.",
        category: "transport",
      });
    } else {
      tips.push({
        id: "tip-jeepney",
        title: "Stretch Your Pesos on Jeepneys",
        message:
          "Consider comparing a ~₱14–₱15 jeepney fare with a chartered tricycle before choosing your transport.",
        category: "transport",
      });
    }

    if (prefs.allergies.length > 0 || prefs.customAllergy.trim()) {
      tips.push({
        id: "tip-allergy",
        title: "Verify Food Ingredients",
        message:
          "Crabby excludes confirmed allergen matches, but local eateries may have unverified cross-contact. Always double-check sauces and shared grills on-site.",
        category: "food",
      });
    }

    if (budget?.isOverBudget) {
      tips.push({
        id: "tip-over-budget",
        title: "Trimming Your Total",
        message: `Your current plan exceeds your ${formatPHP(totalGroupBudget)} budget by ${formatPHP(Math.abs(budget.remainingGroupBudget))}. Try swapping one paid stop for Fort Pilar or Pasonanca Park.`,
        category: "budget",
      });
    }
  }

  tips.push({
    id: "tip-verify-rates",
    title: "Confirm Local Rates",
    message:
      "Prices and transportation estimates are indicative only. Don't forget to confirm current rates, schedules, and availability before starting your trip!",
    category: "general",
  });

  // Deduplicate by id
  const seen = new Set<string>();
  return tips.filter((t) => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
}
