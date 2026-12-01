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
      note: "Suggested transit: Public jeepney or short tricycle ride (confirm fare before boarding).",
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

  // Separate boat or land transport cleanly inside note; item cost tracks its primary fee
  // If it has an associated boat, rec.estimatedGroupCost already includes boat + entrance.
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

  const items: ItineraryItem[] = [];
  const usedAttractions = new Set<string>();
  let runningBudgetUsed = 0;

  // Pick budget-appropriate food items (never blow the whole budget on one meal)
  const sortedAffordableFoods = [...foods].sort((a, b) => {
    const aScore = a.matchScore - (a.estimatedGroupCost > totalGroupBudget * 0.35 ? 25 : 0);
    const bScore = b.matchScore - (b.estimatedGroupCost > totalGroupBudget * 0.35 ? 25 : 0);
    return bScore - aScore;
  });

  const pickNextAttraction = (preferLong: boolean): RecommendationItem | null => {
    const candidates = attractions.filter((a) => !usedAttractions.has(a.id));
    if (candidates.length === 0) return null;

    if (preferLong) {
      const longOne = candidates.find((c) => c.recommendedDurationMinutes >= 200);
      if (longOne) return longOne;
    } else {
      const shortOne = candidates.find((c) => c.recommendedDurationMinutes < 200);
      if (shortOne) return shortOne;
    }
    return candidates[0];
  };

  for (let day = 1; day <= days; day++) {
    // Morning attraction
    const morningDest = pickNextAttraction(true);
    let dayHasLongTrip = false;

    if (morningDest) {
      usedAttractions.add(morningDest.id);
      dayHasLongTrip = morningDest.recommendedDurationMinutes >= 240;
      const item = buildItineraryItemFromRecommendation(
        morningDest,
        day,
        "Morning",
        travelers,
        perPersonBudget,
      );
      items.push(item);
      runningBudgetUsed += item.estimatedGroupCost;
    }

    // Lunch food stop (if Restaurants and Food selected or available)
    if (sortedAffordableFoods.length > 0 && prefs.services.includes("Restaurants and Food")) {
      const affordableLunch =
        sortedAffordableFoods.find(
          (f) => runningBudgetUsed + f.estimatedGroupCost <= totalGroupBudget * 0.9,
        ) ?? sortedAffordableFoods[sortedAffordableFoods.length - 1];

      if (affordableLunch) {
        const lunchItem = buildItineraryItemFromRecommendation(
          affordableLunch,
          day,
          "Lunch",
          travelers,
          perPersonBudget,
        );
        items.push(lunchItem);
        runningBudgetUsed += lunchItem.estimatedGroupCost;
      }
    }

    // Afternoon attraction (only if morning wasn't a full-day excursion like Merloquet Falls / Once Islas, or pick a light nearby stop)
    const afternoonDest = dayHasLongTrip
      ? attractions.find(
          (a) =>
            !usedAttractions.has(a.id) &&
            a.recommendedDurationMinutes <= 90 &&
            (a.id === "paseo-del-mar" || a.id === "fort-pilar"),
        ) ?? null
      : pickNextAttraction(false);

    if (afternoonDest) {
      usedAttractions.add(afternoonDest.id);
      const item = buildItineraryItemFromRecommendation(
        afternoonDest,
        day,
        "Afternoon",
        travelers,
        perPersonBudget,
      );
      items.push(item);
      runningBudgetUsed += item.estimatedGroupCost;
    }

    // Evening: either Paseo del Mar / light stroll or dinner/merienda, plus stay if Hotels selected and multi-day
    const eveningFood =
      sortedAffordableFoods.length > 1
        ? sortedAffordableFoods[1]
        : sortedAffordableFoods[0];

    if (
      eveningFood &&
      prefs.services.includes("Restaurants and Food") &&
      runningBudgetUsed + eveningFood.estimatedGroupCost <= totalGroupBudget
    ) {
      const dinnerItem = buildItineraryItemFromRecommendation(
        eveningFood,
        day,
        "Evening",
        travelers,
        perPersonBudget,
      );
      items.push(dinnerItem);
      runningBudgetUsed += dinnerItem.estimatedGroupCost;
    } else {
      const eveningDest = pickNextAttraction(false);
      if (eveningDest) {
        usedAttractions.add(eveningDest.id);
        const item = buildItineraryItemFromRecommendation(
          eveningDest,
          day,
          "Evening",
          travelers,
          perPersonBudget,
        );
        items.push(item);
        runningBudgetUsed += item.estimatedGroupCost;
      }
    }

    // Add overnight stay for nights < durationDays when Hotels and Accommodation is requested
    if (
      day < days &&
      stays.length > 0 &&
      prefs.services.includes("Hotels and Accommodation")
    ) {
      const stay = stays[0];
      const stayItem = buildItineraryItemFromRecommendation(
        stay,
        day,
        "Evening",
        travelers,
        perPersonBudget,
      );
      stayItem.title = `${stay.name} (Night ${day})`;
      items.push(stayItem);
      runningBudgetUsed += stayItem.estimatedGroupCost;
    }
  }

  // Fallback if user selected only Accommodation or Transportation Guide without Attractions/Food
  if (items.length === 0 && recommendations.length > 0) {
    const first = recommendations[0];
    items.push(
      buildItineraryItemFromRecommendation(
        first,
        1,
        "Morning",
        travelers,
        perPersonBudget,
      ),
    );
  }

  // Ensure deterministic slot ordering per day
  const slotOrder: Record<ItinerarySlot, number> = {
    Morning: 0,
    Lunch: 1,
    Afternoon: 2,
    Evening: 3,
  };

  return items.sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return slotOrder[a.slot] - slotOrder[b.slot];
  });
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
