import { ZAMBOANGA_ACTIVITIES_AND_STAYS } from "@/data/activities";
import { ZAMBOANGA_DESTINATIONS } from "@/data/destinations";
import { ZAMBOANGA_RESTAURANTS } from "@/data/restaurants";
import { evaluateFoodSafety } from "@/lib/destination-filter";
import { getTransportCalculationById } from "@/lib/transportation-calculator";
import { formatPHP, getBudgetTotals } from "@/lib/utils";
import type { TourismEntry } from "@/types/destination";
import type { RecommendationItem, ScoreBreakdown } from "@/types/recommendation";
import type { TravelerPreset, TripPreferences } from "@/types/trip";

export interface RecommendationResult {
  recommendations: RecommendationItem[];
  excludedItems: Array<{ id: string; name: string; reason: string }>;
  hasSufficientMatches: boolean;
  guidanceMessage?: string;
}

export function getAllTourismEntries(): TourismEntry[] {
  return [
    ...ZAMBOANGA_DESTINATIONS,
    ...ZAMBOANGA_RESTAURANTS,
    ...ZAMBOANGA_ACTIVITIES_AND_STAYS,
  ];
}

export function computeEntryEstimatedCost(
  entry: TourismEntry,
  travelers: number,
): { groupCost: number; perPersonCost: number; includesBoatCost: boolean } {
  const safeTravelers = Math.max(1, travelers);
  let baseGroupCost = 0;

  switch (entry.pricingUnit) {
    case "free":
      baseGroupCost = 0;
      break;
    case "per_person":
      baseGroupCost = entry.estimatedPrice * safeTravelers;
      break;
    case "per_group":
    case "per_boat": {
      const cap = Math.max(1, entry.maxCapacity ?? safeTravelers);
      const units = Math.ceil(safeTravelers / cap);
      baseGroupCost = entry.estimatedPrice * units;
      break;
    }
    case "per_room": {
      const cap = Math.max(1, entry.maxCapacity ?? 2);
      const rooms = Math.ceil(safeTravelers / cap);
      baseGroupCost = entry.estimatedPrice * rooms;
      break;
    }
  }

  let boatCost = 0;
  let includesBoatCost = false;
  if (entry.associatedBoatId) {
    const boatCalc = getTransportCalculationById(
      entry.associatedBoatId,
      safeTravelers,
    );
    if (boatCalc) {
      boatCost = boatCalc.groupCostTypical;
      includesBoatCost = true;
    }
  }

  const totalGroup = baseGroupCost + boatCost;
  return {
    groupCost: totalGroup,
    perPersonCost: Math.round(totalGroup / safeTravelers),
    includesBoatCost,
  };
}

function inferTravelerGroup(travelers: number, preset: TravelerPreset): string {
  if (travelers === 1 || preset === "solo") return "solo";
  if (travelers === 2 || preset === "couple") return "couple";
  if (travelers <= 5 && preset === "barkada") return "barkada";
  return "group";
}

function calculateWeightedScore(
  entry: TourismEntry,
  prefs: TripPreferences,
  groupCost: number,
  perPersonCost: number,
): ScoreBreakdown {
  const { totalGroupBudget, perPersonBudget } = getBudgetTotals(prefs);

  // 1. Interest compatibility (30%)
  let interestScore = 14;
  if (prefs.interests.length > 0) {
    const matchingInterests = entry.relevantInterests.filter((interest) =>
      prefs.interests.includes(interest),
    );
    const ratio = matchingInterests.length / Math.min(2, prefs.interests.length);
    interestScore = Math.round(Math.min(1, ratio) * 30);
    if (matchingInterests.length === 0 && entry.serviceType === "Hotels and Accommodation") {
      interestScore = 18;
    }
  } else {
    interestScore = 22;
  }

  // 2. Budget compatibility (30%)
  let budgetScore = 30;
  if (groupCost === 0) {
    budgetScore = 30;
  } else {
    const targetAllocation =
      entry.serviceType === "Hotels and Accommodation"
        ? totalGroupBudget * 0.45
        : entry.serviceType === "Restaurants and Food"
          ? totalGroupBudget * 0.22
          : totalGroupBudget * 0.4;

    if (groupCost <= targetAllocation) {
      budgetScore = 30;
    } else if (groupCost <= totalGroupBudget * 0.65) {
      budgetScore = 22;
    } else if (groupCost <= totalGroupBudget) {
      budgetScore = 14;
    } else if (perPersonCost <= perPersonBudget) {
      budgetScore = 10;
    } else {
      budgetScore = 4;
    }
  }

  // 3. Group suitability (20%)
  const groupKey = inferTravelerGroup(prefs.travelers, prefs.travelerPreset);
  const directGroupMatch = entry.groupSuitability.includes(
    groupKey as TourismEntry["groupSuitability"][number],
  );
  const groupScore = directGroupMatch ? 20 : 10;

  // 4. Duration and schedule compatibility (10%)
  // Full-day trips like Merloquet Falls / Once Islas fit best in 2+ days or dedicated 1-day adventure
  const isLongExcursion = entry.recommendedDurationMinutes >= 270;
  let durationScore = 10;
  if (isLongExcursion && prefs.durationDays === 1) {
    durationScore = 5;
  } else if (entry.recommendedDurationMinutes <= 120) {
    durationScore = 10;
  }

  // 5. Selected service compatibility (10%)
  const serviceSelected =
    prefs.services.length === 0 || prefs.services.includes(entry.serviceType);
  const serviceScore = serviceSelected ? 10 : 0;

  return {
    interest: interestScore,
    budget: budgetScore,
    group: groupScore,
    duration: durationScore,
    service: serviceScore,
  };
}

function buildReason(
  entry: TourismEntry,
  prefs: TripPreferences,
  groupCost: number,
  perPersonCost: number,
  includesBoatCost: boolean,
): string {
  const matchedInterests = entry.relevantInterests.filter((i) =>
    prefs.interests.includes(i),
  );
  const parts: string[] = [];

  if (matchedInterests.length > 0) {
    parts.push(`Matches your ${matchedInterests.slice(0, 2).join(" & ")} interest`);
  } else {
    parts.push(`Classic Zamboanga ${entry.category.toLowerCase()} pick`);
  }

  if (groupCost === 0) {
    parts.push("free admission helps stretch your budget");
  } else if (includesBoatCost && prefs.travelers >= 3) {
    parts.push(
      `shared boat splits to ~${formatPHP(perPersonCost)}/person for ${prefs.travelers} travelers`,
    );
  } else if (entry.pricingUnit === "per_room" && prefs.travelers >= 3) {
    parts.push(
      `shared room lowers lodging to ~${formatPHP(perPersonCost)}/person`,
    );
  } else {
    parts.push(`estimated ~${formatPHP(perPersonCost)}/person`);
  }

  return `${parts.join(" — ")}.`;
}

export function generateRecommendations(
  prefs: TripPreferences,
): RecommendationResult {
  const { totalGroupBudget } = getBudgetTotals(prefs);
  const allEntries = getAllTourismEntries();
  const excludedItems: Array<{ id: string; name: string; reason: string }> = [];
  const recommendations: RecommendationItem[] = [];

  for (const entry of allEntries) {
    // Hard constraint 1: Unavailable activities
    if (!entry.isAvailable) {
      excludedItems.push({
        id: entry.id,
        name: entry.name,
        reason: "Currently marked unavailable.",
      });
      continue;
    }

    // Hard constraint 2: Selected services filter
    if (
      prefs.services.length > 0 &&
      !prefs.services.includes(entry.serviceType)
    ) {
      continue;
    }

    // Hard constraint 3: Allergen & dietary hard exclusions
    const safety = evaluateFoodSafety(
      entry,
      prefs.allergies,
      prefs.customAllergy,
      prefs.dietaryPreference,
    );
    if (safety.excluded) {
      excludedItems.push({
        id: entry.id,
        name: entry.name,
        reason: safety.excludeReason ?? "Excluded by dietary or allergy filter.",
      });
      continue;
    }

    // Hard constraint 4: Strict cost feasibility including minimum required land transit
    const { groupCost, perPersonCost, includesBoatCost } =
      computeEntryEstimatedCost(entry, prefs.travelers);

    let minTransitCost = 0;
    if (entry.serviceType !== "Hotels and Accommodation") {
      if (entry.id === "merloquet-falls") {
        const bus = getTransportCalculationById("bus-sibulao", prefs.travelers);
        const habal = getTransportCalculationById("habal-habal", prefs.travelers);
        minTransitCost =
          (bus?.groupCostTypical ?? 80 * prefs.travelers) * 2 +
          (habal?.groupCostTypical ?? 400);
      } else {
        minTransitCost = 15 * prefs.travelers;
      }
    }

    const fullVisitGroupCost = groupCost + minTransitCost;
    if (fullVisitGroupCost > totalGroupBudget) {
      excludedItems.push({
        id: entry.id,
        name: entry.name,
        reason: `Estimated visit + transit cost (${formatPHP(fullVisitGroupCost)}) exceeds your ${formatPHP(totalGroupBudget)} budget.`,
      });
      continue;
    }

    // Hard constraint 5: Boat capacity check note + Merloquet 1-day warning if tight
    const warnings: string[] = [];
    if (safety.warningNotice) {
      warnings.push(safety.warningNotice);
    }
    if (entry.associatedBoatId) {
      const boatCalc = getTransportCalculationById(
        entry.associatedBoatId,
        prefs.travelers,
      );
      if (boatCalc && boatCalc.unitsNeeded > 1) {
        warnings.push(
          `Your group of ${prefs.travelers} requires ${boatCalc.unitsNeeded} boats (max ${boatCalc.option.capacity} pax/boat).`,
        );
      } else if (boatCalc) {
        warnings.push(
          `Includes indicative boat estimate (${formatPHP(boatCalc.groupCostTypical)} for ${boatCalc.unitsNeeded} boat, max ${boatCalc.option.capacity} pax).`,
        );
      }
    }
    if (entry.id === "merloquet-falls" && prefs.durationDays === 1) {
      warnings.push(
        "Requires long upland travel (bus + habal-habal); confirm early morning departure for a 1-day trip.",
      );
    }
    if (!entry.operatingHoursVerified) {
      warnings.push("Confirm current rates, hours, and registration requirements before visiting.");
    }

    const breakdown = calculateWeightedScore(
      entry,
      prefs,
      groupCost,
      perPersonCost,
    );
    const matchScore =
      breakdown.interest +
      breakdown.budget +
      breakdown.group +
      breakdown.duration +
      breakdown.service;

    recommendations.push({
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
      estimatedGroupCost: groupCost,
      estimatedPerPersonCost: perPersonCost,
      matchScore,
      scoreBreakdown: breakdown,
      reason: buildReason(
        entry,
        prefs,
        groupCost,
        perPersonCost,
        includesBoatCost,
      ),
      warnings,
      verificationStatus: entry.verificationStatus,
      allergenNotice: safety.warningNotice,
      operatingHours: entry.operatingHours,
      operatingHoursVerified: entry.operatingHoursVerified,
      recommendedDurationMinutes: entry.recommendedDurationMinutes,
      recommendedTransportIds: entry.recommendedTransportIds,
      associatedBoatId: entry.associatedBoatId,
    });
  }

  recommendations.sort((a, b) => b.matchScore - a.matchScore);

  const hasSufficientMatches = recommendations.length >= 2;
  let guidanceMessage: string | undefined;
  if (!hasSufficientMatches) {
    guidanceMessage =
      "Crabby found very few matches for your current filters. Try increasing your budget, selecting more services, or broadening your travel interests.";
  }

  return {
    recommendations,
    excludedItems,
    hasSufficientMatches,
    guidanceMessage,
  };
}
