import { calculateBudgetSummary } from "@/lib/budget-calculator";
import { getAllTourismEntries } from "@/lib/recommendation-engine";
import {
  chooseBestLandTransportForGroup,
  getTransportCalculationById,
} from "@/lib/transportation-calculator";
import { formatPHP, getBudgetTotals } from "@/lib/utils";
import type {
  ExpenseCategoryKey,
  ItineraryItem,
  ItinerarySlot,
  RecommendationItem,
} from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

const SLOT_ORDER: Record<ItinerarySlot, number> = {
  Morning: 0,
  Lunch: 1,
  Afternoon: 2,
  Evening: 3,
};

function sortItineraryItems(items: ItineraryItem[]): ItineraryItem[] {
  return [...items].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
  });
}

function mapServiceToExpenseCategory(
  rec: RecommendationItem,
): ExpenseCategoryKey {
  if (rec.serviceType === "Restaurants and Food") return "food";
  if (rec.serviceType === "Hotels and Accommodation") return "accommodation";
  if (rec.serviceType === "Activities and Experiences") return "activities";
  if (rec.serviceType === "Transportation Guide") return "transportation";
  return "entrance_fees";
}

function getLandTransportEstimateForDestination(
  rec: RecommendationItem,
  travelers: number,
  perPersonBudget: number,
): { groupCost: number; note: string } {
  if (rec.id === "merloquet-falls") {
    const bus = getTransportCalculationById("bus-sibulao", travelers);
    const habal = getTransportCalculationById("habal-habal", travelers);
    const busRoundtrip = (bus?.groupCostTypical ?? 80 * travelers) * 2;
    const habalCost = habal?.groupCostTypical ?? 400;
    const total = busRoundtrip + habalCost;
    return {
      groupCost: total,
      note: `Suggested route: Rural bus roundtrip (~${formatPHP(busRoundtrip)} group) + ${habal?.unitsNeeded ?? 1} habal-habal (~${formatPHP(habalCost)} roundtrip). Confirm return bus schedule.`,
    };
  }

  const bestLand = chooseBestLandTransportForGroup(
    rec.recommendedTransportIds,
    travelers,
    perPersonBudget,
  );
  if (!bestLand) {
    return {
      groupCost: 15 * travelers,
      note: "Suggested transit: Public jeepney or walkable downtown stop (confirm fare before boarding).",
    };
  }

  const pakyawHint = bestLand.option.supportsPakyaw
    ? " (pakyaw/charter option available)"
    : "";

  return {
    groupCost: bestLand.groupCostTypical,
    note: `Suggested transit: ${bestLand.option.name}${pakyawHint} — est. ${formatPHP(bestLand.groupCostTypical)} group (${formatPHP(bestLand.perPersonTypical)}/pax).`,
  };
}

export function buildItineraryItemFromRecommendation(
  rec: RecommendationItem,
  day: number,
  slot: ItinerarySlot,
  travelers: number,
  perPersonBudget: number,
): ItineraryItem {
  const baseExpenseCat = mapServiceToExpenseCategory(rec);
  const land = getLandTransportEstimateForDestination(
    rec,
    travelers,
    perPersonBudget,
  );

  const isShared =
    Boolean(rec.associatedBoatId) ||
    rec.pricingUnit === "per_group" ||
    rec.pricingUnit === "per_boat" ||
    rec.pricingUnit === "per_room";

  let transportNote = land.note;
  if (rec.associatedBoatId) {
    const boatCalc = getTransportCalculationById(rec.associatedBoatId, travelers);
    if (boatCalc) {
      transportNote = `${boatCalc.option.name}: ${boatCalc.unitsNeeded} boat (~${formatPHP(boatCalc.groupCostTypical)} total, ${formatPHP(boatCalc.perPersonTypical)}/pax) + ${land.note}`;
    }
  }

  return {
    id: `itin-${day}-${slot}-${rec.id}-${Math.random().toString(36).slice(2, 6)}`,
    day,
    slot,
    title: rec.name,
    destinationId: rec.id,
    destinationName: rec.name,
    category: rec.category,
    location: rec.location,
    estimatedGroupCost: rec.estimatedGroupCost,
    estimatedPerPersonCost: rec.estimatedPerPersonCost,
    expenseCategory: rec.associatedBoatId ? "boat_rentals" : baseExpenseCat,
    isSharedCost: isShared,
    transportationNotes: transportNote,
    warnings: rec.warnings,
    latitude: rec.latitude,
    longitude: rec.longitude,
  };
}

/**
 * Checks whether adding `candidate` keeps the ENTIRE itinerary's true cost
 * (including entrance fees, boats, meals, stays, AND land transit) strictly
 * less than or equal to the user's available budget.
 */
export function fitsWithinStrictBudget(
  prefs: TripPreferences,
  currentItems: ItineraryItem[],
  candidate: ItineraryItem,
): boolean {
  const { totalGroupBudget } = getBudgetTotals(prefs);
  const simulated = sortItineraryItems([...currentItems, candidate]);
  const summary = calculateBudgetSummary(prefs, simulated);
  return summary.totalGroupExpenses <= totalGroupBudget;
}

export function generateItinerary(
  prefs: TripPreferences,
  recommendations: RecommendationItem[],
): ItineraryItem[] {
  const days = Math.max(1, Math.min(4, prefs.durationDays));
  const travelers = Math.max(1, prefs.travelers);
  const { totalGroupBudget, perPersonBudget } = getBudgetTotals(prefs);

  const attractions = recommendations.filter(
    (r) =>
      r.serviceType === "Tourist Attractions" ||
      r.serviceType === "Activities and Experiences",
  );
  const foods = recommendations.filter(
    (r) => r.serviceType === "Restaurants and Food",
  );
  const stays = recommendations.filter(
    (r) => r.serviceType === "Hotels and Accommodation",
  );

  let items: ItineraryItem[] = [];
  const usedAttractions = new Set<string>();

  const tryAddIfWithinBudget = (candidate: ItineraryItem): boolean => {
    if (fitsWithinStrictBudget(prefs, items, candidate)) {
      items = sortItineraryItems([...items, candidate]);
      return true;
    }
    return false;
  };

  // Reserve accommodation first for multi-day trips when Hotels are requested,
  // choosing the best-matching stay that fits comfortably within budget.
  if (days > 1 && stays.length > 0 && prefs.services.includes("Hotels and Accommodation")) {
    const nights = days - 1;
    const affordableStay = [...stays]
      .sort((a, b) => a.estimatedGroupCost - b.estimatedGroupCost)
      .find((stay) => stay.estimatedGroupCost * nights <= totalGroupBudget * 0.75)
      ?? [...stays].sort((a, b) => a.estimatedGroupCost - b.estimatedGroupCost)[0];

    if (affordableStay) {
      for (let night = 1; night <= nights; night++) {
        const stayItem = buildItineraryItemFromRecommendation(
          affordableStay,
          night,
          "Evening",
          travelers,
          perPersonBudget,
        );
        stayItem.title = `${affordableStay.name} (Night ${night})`;
        tryAddIfWithinBudget(stayItem);
      }
    }
  }

  // Sort foods balancing match score and affordability so tight budgets still get local eats
  const sortedFoods = [...foods].sort((a, b) => {
    const aPenalty = a.estimatedGroupCost > totalGroupBudget * 0.35 ? 30 : 0;
    const bPenalty = b.estimatedGroupCost > totalGroupBudget * 0.35 ? 30 : 0;
    const diff = b.matchScore - bPenalty - (a.matchScore - aPenalty);
    if (diff !== 0) return diff;
    return a.estimatedGroupCost - b.estimatedGroupCost;
  });

  const pickFittingAttraction = (
    day: number,
    slot: ItinerarySlot,
    preferLong: boolean,
    restrictQuickWaterfront = false,
  ): boolean => {
    let candidates = attractions.filter((a) => !usedAttractions.has(a.id));
    if (restrictQuickWaterfront) {
      candidates = candidates.filter(
        (a) =>
          a.recommendedDurationMinutes <= 90 &&
          (a.id === "paseo-del-mar" ||
            a.id === "fort-pilar" ||
            a.id === "activity-vinta-sunset"),
      );
    }

    const ordered = [...candidates].sort((a, b) => {
      if (preferLong) {
        const aLong = a.recommendedDurationMinutes >= 200 ? 1 : 0;
        const bLong = b.recommendedDurationMinutes >= 200 ? 1 : 0;
        if (aLong !== bLong) return bLong - aLong;
      } else {
        const aShort = a.recommendedDurationMinutes < 200 ? 1 : 0;
        const bShort = b.recommendedDurationMinutes < 200 ? 1 : 0;
        if (aShort !== bShort) return bShort - aShort;
      }
      return b.matchScore - a.matchScore;
    });

    for (const candidateRec of ordered) {
      const candidateItem = buildItineraryItemFromRecommendation(
        candidateRec,
        day,
        slot,
        travelers,
        perPersonBudget,
      );
      if (tryAddIfWithinBudget(candidateItem)) {
        usedAttractions.add(candidateRec.id);
        return true;
      }
    }
    return false;
  };

  const pickFittingFood = (
    day: number,
    slot: ItinerarySlot,
    excludeIds: Set<string>,
  ): boolean => {
    if (!prefs.services.includes("Restaurants and Food") || sortedFoods.length === 0) {
      return false;
    }

    // Try non-repeated food spots first, then allow repeating affordable favorites on multi-day trips
    const primary = sortedFoods.filter((f) => !excludeIds.has(f.id));
    const fallback = sortedFoods.filter((f) => excludeIds.has(f.id));
    const ordered = [...primary, ...fallback];

    for (const foodRec of ordered) {
      const foodItem = buildItineraryItemFromRecommendation(
        foodRec,
        day,
        slot,
        travelers,
        perPersonBudget,
      );
      if (tryAddIfWithinBudget(foodItem)) {
        excludeIds.add(foodRec.id);
        return true;
      }
    }
    return false;
  };

  for (let day = 1; day <= days; day++) {
    const usedFoodToday = new Set<string>();

    // Morning attraction
    const beforeCount = items.length;
    pickFittingAttraction(day, "Morning", true);
    const addedMorning = items.length > beforeCount;
    const morningItem = addedMorning
      ? items.find((i) => i.day === day && i.slot === "Morning")
      : null;
    const morningRec = morningItem
      ? attractions.find((a) => a.id === morningItem.destinationId)
      : null;
    const dayHasLongTrip = (morningRec?.recommendedDurationMinutes ?? 0) >= 240;

    // Lunch food stop (only added if strictly within remaining budget!)
    pickFittingFood(day, "Lunch", usedFoodToday);

    // Afternoon attraction
    pickFittingAttraction(day, "Afternoon", false, dayHasLongTrip);

    // Evening food or waterfront attraction (strictly within budget!)
    const addedEveningFood = pickFittingFood(day, "Evening", usedFoodToday);
    if (!addedEveningFood) {
      pickFittingAttraction(day, "Evening", false, true);
    }
  }

  // Final safety invariant: trim highest-cost item if any rounding/edge case ever exceeded budget
  while (items.length > 0) {
    const check = calculateBudgetSummary(prefs, items);
    if (check.totalGroupExpenses <= totalGroupBudget) break;
    // Remove the most expensive item
    let maxIdx = 0;
    for (let i = 1; i < items.length; i++) {
      if (items[i].estimatedGroupCost > items[maxIdx].estimatedGroupCost) {
        maxIdx = i;
      }
    }
    items = items.filter((_, idx) => idx !== maxIdx);
  }

  return sortItineraryItems(items);
}

export function createItineraryItemByDestinationId(
  destinationId: string,
  day: number,
  slot: ItinerarySlot,
  prefs: TripPreferences,
  recommendations: RecommendationItem[],
): ItineraryItem | null {
  const rec = recommendations.find((r) => r.id === destinationId);
  const { perPersonBudget } = getBudgetTotals(prefs);

  if (rec) {
    return buildItineraryItemFromRecommendation(
      rec,
      day,
      slot,
      prefs.travelers,
      perPersonBudget,
    );
  }

  const entry = getAllTourismEntries().find((e) => e.id === destinationId);
  if (!entry) return null;

  const fallbackRec: RecommendationItem = {
    id: entry.id,
    name: entry.name,
    category: entry.category,
    serviceType: entry.serviceType,
    description: entry.description,
    shortDescription: entry.shortDescription,
    image: entry.image,
    location: entry.location,
    latitude: entry.latitude,
    longitude: entry.longitude,
    coordinatesApproximate: entry.coordinatesApproximate,
    estimatedUnitPrice: entry.estimatedPrice,
    pricingUnit: entry.pricingUnit,
    maxCapacity: entry.maxCapacity,
    estimatedGroupCost:
      entry.pricingUnit === "free"
        ? 0
        : entry.pricingUnit === "per_person"
          ? entry.estimatedPrice * prefs.travelers
          : entry.estimatedPrice,
    estimatedPerPersonCost:
      entry.pricingUnit === "free"
        ? 0
        : entry.pricingUnit === "per_person"
          ? entry.estimatedPrice
          : Math.round(entry.estimatedPrice / Math.max(1, prefs.travelers)),
    matchScore: 70,
    scoreBreakdown: {
      interest: 20,
      budget: 20,
      group: 15,
      duration: 10,
      service: 5,
    },
    reason: "Added manually to your Zamboanga itinerary.",
    warnings: ["Confirm current rates and availability before visiting."],
    verificationStatus: entry.verificationStatus,
    operatingHours: entry.operatingHours,
    operatingHoursVerified: entry.operatingHoursVerified,
    recommendedDurationMinutes: entry.recommendedDurationMinutes,
    recommendedTransportIds: entry.recommendedTransportIds,
    associatedBoatId: entry.associatedBoatId,
  };

  return buildItineraryItemFromRecommendation(
    fallbackRec,
    day,
    slot,
    prefs.travelers,
    perPersonBudget,
  );
}
