import { getAllTourismEntries } from "@/lib/recommendation-engine";
import { getTransportCalculationById } from "@/lib/transportation-calculator";
import { formatPHP, getBudgetTotals } from "@/lib/utils";
import type {
  BudgetAlternativeSuggestion,
  BudgetSummary,
  ExpenseCategoryBreakdown,
  ExpenseCategoryKey,
  ItineraryItem,
} from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

const CATEGORY_LABELS: Record<ExpenseCategoryKey, string> = {
  transportation: "Transportation",
  boat_rentals: "Boat Rentals",
  entrance_fees: "Entrance Fees",
  food: "Food & Dining",
  accommodation: "Accommodation",
  activities: "Activities",
};

export function calculateBudgetSummary(
  prefs: TripPreferences,
  itinerary: ItineraryItem[],
): BudgetSummary {
  const travelers = Math.max(1, prefs.travelers);
  const { totalGroupBudget, perPersonBudget } = getBudgetTotals(prefs);
  const allEntries = getAllTourismEntries();

  const totalsByCategory: Record<ExpenseCategoryKey, number> = {
    transportation: 0,
    boat_rentals: 0,
    entrance_fees: 0,
    food: 0,
    accommodation: 0,
    activities: 0,
  };

  // Track unique boat IDs per day so a boat trip isn't double-counted
  const countedBoatsPerDay = new Set<string>();

  for (const item of itinerary) {
    const entry = allEntries.find((e) => e.id === item.destinationId);

    if (entry?.associatedBoatId) {
      const boatKey = `${item.day}-${entry.associatedBoatId}`;
      const boatCalc = getTransportCalculationById(
        entry.associatedBoatId,
        travelers,
      );
      const boatCost = boatCalc ? boatCalc.groupCostTypical : 0;
      const entrancePart = Math.max(0, item.estimatedGroupCost - boatCost);

      if (!countedBoatsPerDay.has(boatKey)) {
        countedBoatsPerDay.add(boatKey);
        totalsByCategory.boat_rentals += boatCost;
      }
      totalsByCategory.entrance_fees += entrancePart;
    } else {
      totalsByCategory[item.expenseCategory] += item.estimatedGroupCost;
    }

    // Add indicative land transit estimate per itinerary stop (except overnight accommodation line)
    if (item.expenseCategory !== "accommodation") {
      if (item.destinationId === "merloquet-falls") {
        const bus = getTransportCalculationById("bus-sibulao", travelers);
        const habal = getTransportCalculationById("habal-habal", travelers);
        const busRoundtrip = (bus?.groupCostTypical ?? 80 * travelers) * 2;
        const habalCost = habal?.groupCostTypical ?? 400;
        totalsByCategory.transportation += busRoundtrip + habalCost;
      } else {
        // Indicative local jeepney/short transit hop per stop
        totalsByCategory.transportation += 15 * travelers;
      }
    }
  }

  const totalGroupExpenses = Object.values(totalsByCategory).reduce(
    (sum, val) => sum + val,
    0,
  );
  const estimatedIndividualExpenses = Math.round(totalGroupExpenses / travelers);
  const remainingGroupBudget = totalGroupBudget - totalGroupExpenses;
  const remainingPerPersonBudget = perPersonBudget - estimatedIndividualExpenses;
  const utilizationPercent =
    totalGroupBudget > 0
      ? Math.round((totalGroupExpenses / totalGroupBudget) * 100)
      : 0;
  const isOverBudget = totalGroupExpenses > totalGroupBudget;

  const categoryBreakdown: ExpenseCategoryBreakdown[] = (
    Object.keys(CATEGORY_LABELS) as ExpenseCategoryKey[]
  ).map((key) => {
    const groupAmount = Math.round(totalsByCategory[key]);
    return {
      key,
      label: CATEGORY_LABELS[key],
      groupAmount,
      perPersonAmount: Math.round(groupAmount / travelers),
      percentage:
        totalGroupExpenses > 0
          ? Math.round((groupAmount / totalGroupExpenses) * 100)
          : 0,
    };
  });

  const cheaperAlternatives: BudgetAlternativeSuggestion[] = [];

  if (isOverBudget || utilizationPercent >= 80) {
    if (itinerary.some((i) => i.destinationId === "alavar-seafood")) {
      cheaperAlternatives.push({
        title: "Swap Alavar Seafood for Downtown Satti or Pyanggang",
        description:
          "Replacing a seafood platter meal (~₱450/pax) with Jimmy's Satti (~₱110/pax) or Chicken Pyanggang (~₱135/pax) frees up substantial food budget.",
        potentialSavings: Math.max(0, (450 - 135) * travelers),
      });
    }

    if (
      itinerary.some((i) => i.destinationId === "once-islas") &&
      totalGroupBudget < 4500
    ) {
      cheaperAlternatives.push({
        title: "Choose Sta. Cruz Island instead of Once Islas",
        description:
          "Sta. Cruz boat rentals (~₱1,100 typical) are generally more affordable than Once Islas multi-island charters (~₱1,800 typical).",
        potentialSavings: 700,
      });
    }

    if (
      itinerary.some((i) => i.destinationId === "merloquet-falls") &&
      travelers > 1
    ) {
      cheaperAlternatives.push({
        title: "Take the Rural Bus + Shared Habal-habal",
        description:
          "Taking the ~₱80 bus to Sibulao junction before chartering habal-habal saves significantly compared to private city van hires.",
        potentialSavings: 300,
      });
    }

    if (cheaperAlternatives.length === 0) {
      cheaperAlternatives.push({
        title: "Prioritize Free Heritage & Park Stops",
        description: `Fort Pilar, Paseo del Mar, Pasonanca Park, and Yakan Village have free entry and keep your ${formatPHP(totalGroupBudget)} budget intact.`,
        potentialSavings: 200 * travelers,
      });
    }
  }

  return {
    travelers,
    totalGroupExpenses,
    estimatedIndividualExpenses,
    availableGroupBudget: totalGroupBudget,
    availablePerPersonBudget: perPersonBudget,
    remainingGroupBudget,
    remainingPerPersonBudget,
    utilizationPercent,
    isOverBudget,
    categoryBreakdown,
    cheaperAlternatives,
  };
}
