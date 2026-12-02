import { ZAMBOANGA_DESTINATIONS } from "@/data/destinations";
import { ZAMBOANGA_RESTAURANTS } from "@/data/restaurants";
import { TRANSPORTATION_OPTIONS } from "@/data/transportation";
import { evaluateFoodSafety } from "@/lib/destination-filter";
import { generateItinerary } from "@/lib/itinerary-generator";
import {
  computeEntryEstimatedCost,
  generateRecommendations,
  getAllTourismEntries,
} from "@/lib/recommendation-engine";
import {
  chooseBestLandTransportForGroup,
  getTransportCalculationById,
} from "@/lib/transportation-calculator";
import {
  formatPHP,
  getBudgetTotals,
  getDefaultPresetPreferences,
} from "@/lib/utils";
import type { DestinationCategory, TourismEntry } from "@/types/destination";
import type {
  BudgetSummary,
  ItineraryItem,
  ItinerarySlot,
} from "@/types/recommendation";
import type {
  Allergen,
  DietaryPreference,
  TravelInterest,
  TripPreferences,
} from "@/types/trip";

export interface ChatStopSuggestion {
  stopNumber: number;
  destinationId: string;
  name: string;
  category: DestinationCategory;
  slot: ItinerarySlot;
  location: string;
  estimatedGroupCost: number;
  estimatedPerPersonCost: number;
  transitHint: string;
  reason: string;
}

export interface CrabbyChatReply {
  text: string;
  stops: ChatStopSuggestion[];
  totalGroupEstimate?: number;
  totalPerPersonEstimate?: number;
  followUpPrompts: string[];
  modeLabel: string;
}

export interface CrabbyChatInput {
  message: string;
  prefs?: TripPreferences | null;
  itinerary?: ItineraryItem[];
  budget?: BudgetSummary | null;
}

function parsePromptOverrides(
  message: string,
  basePrefs: TripPreferences,
): { prefs: TripPreferences; mentionedTopics: string[] } {
  const lower = message.toLowerCase();
  const next: TripPreferences = {
    ...basePrefs,
    interests: [...basePrefs.interests],
    services: [...basePrefs.services],
    allergies: [...basePrefs.allergies],
  };
  const mentionedTopics: string[] = [];

  // Travelers parsing
  const paxMatch = lower.match(/\b(\d{1,2})\s*(?:pax|people|persons|travelers|friends|guests)\b/);
  if (paxMatch) {
    const count = Math.max(1, Math.min(20, Number(paxMatch[1])));
    next.travelers = count;
    next.travelerPreset =
      count === 1 ? "solo" : count === 2 ? "couple" : count <= 5 ? "barkada" : "group";
    mentionedTopics.push(`${count} travelers`);
  } else if (/\bsolo\b/.test(lower)) {
    next.travelers = 1;
    next.travelerPreset = "solo";
    mentionedTopics.push("solo");
  } else if (/\bcouple\b/.test(lower)) {
    next.travelers = 2;
    next.travelerPreset = "couple";
    mentionedTopics.push("couple");
  } else if (/\bbarkada\b/.test(lower)) {
    next.travelers = Math.max(4, next.travelers);
    next.travelerPreset = "barkada";
    mentionedTopics.push("barkada");
  }

  // Budget parsing (e.g., "under 1000", "php 2500", "₱3,000", "budget 1500")
  const budgetMatch = lower.match(
    /(?:under|below|max|budget|with|for|php|₱)\s*₱?\s*(\d[\d,]{2,5})/,
  );
  if (budgetMatch) {
    const parsed = Number(budgetMatch[1].replace(/,/g, ""));
    if (Number.isFinite(parsed) && parsed >= 200) {
      next.budgetMode = "total";
      next.budgetAmount = parsed;
      next.budgetTier = "custom";
      mentionedTopics.push(`${formatPHP(parsed)} budget`);
    }
  } else if (/\b(?:free|zero|no money|cheap|tight budget|tipid)\b/.test(lower)) {
    next.budgetMode = "total";
    next.budgetAmount = Math.min(next.budgetAmount, 800);
    mentionedTopics.push("budget-friendly");
  }

  // Duration parsing
  const dayMatch = lower.match(/\b([1-4])\s*[- ]?days?\b/);
  if (dayMatch) {
    next.durationDays = Number(dayMatch[1]);
  }

  // Interests detection
  const detectedInterests: TravelInterest[] = [];
  if (/\b(?:beach|island|sand|pink|swim|snorkel|sea|sta\.?\s*cruz|once islas)\b/.test(lower)) {
    detectedInterests.push("Beach and Island");
  }
  if (/\b(?:food|eat|hungry|satti|curacha|alavar|knickerbocker|pyanggang|dinner|lunch|breakfast|snack|merienda)\b/.test(lower)) {
    detectedInterests.push("Food Trip");
  }
  if (/\b(?:history|heritage|culture|fort|pilar|yakan|weaving|museum|shrine)\b/.test(lower)) {
    detectedInterests.push("History and Culture");
  }
  if (/\b(?:waterfall|falls|merloquet|hike|nature|park|pasonanca|tree house)\b/.test(lower)) {
    detectedInterests.push("Nature and Adventure", "Waterfalls");
  }
  if (/\b(?:family|kids|parents)\b/.test(lower)) {
    detectedInterests.push("Family-Friendly Activities");
  }

  if (detectedInterests.length > 0) {
    next.interests = Array.from(new Set(detectedInterests));
    if (
      detectedInterests.includes("Food Trip") &&
      !next.services.includes("Restaurants and Food")
    ) {
      next.services.push("Restaurants and Food");
    }
  }

  // Allergies & Dietary parsing
  const allergenKeywords: Array<{ pattern: RegExp; allergen: Allergen }> = [
    { pattern: /\b(?:shellfish|crab|shrimp|squid|curacha)\b/, allergen: "Shellfish" },
    { pattern: /\bpeanut/, allergen: "Peanuts" },
    { pattern: /\btreenut|tree nut|almond|cashew/, allergen: "Tree Nuts" },
    { pattern: /\bfish\b/, allergen: "Fish" },
    { pattern: /\b(?:dairy|milk|lactose|ice cream)\b/, allergen: "Dairy" },
    { pattern: /\begg/, allergen: "Eggs" },
    { pattern: /\bsoy\b/, allergen: "Soy" },
    { pattern: /\b(?:gluten|wheat)\b/, allergen: "Wheat/Gluten" },
  ];
  if (/\b(?:allergy|allergic|avoid|no\s+seafood|no\s+shellfish|no\s+peanut)\b/.test(lower)) {
    for (const rule of allergenKeywords) {
      if (rule.pattern.test(lower) && !next.allergies.includes(rule.allergen)) {
        next.allergies.push(rule.allergen);
      }
    }
  }

  const dietaryRules: Array<{ pattern: RegExp; pref: DietaryPreference }> = [
    { pattern: /\bhalal\b/, pref: "Halal" },
    { pattern: /\bvegan\b/, pref: "Vegan" },
    { pattern: /\bvegetarian\b/, pref: "Vegetarian" },
    { pattern: /\bpescatarian\b/, pref: "Pescatarian" },
  ];
  for (const rule of dietaryRules) {
    if (rule.pattern.test(lower)) {
      next.dietaryPreference = rule.pref;
    }
  }

  return { prefs: next, mentionedTopics };
}

function buildTransitHint(entry: TourismEntry, travelers: number, perPersonBudget: number): string {
  if (entry.id === "merloquet-falls") {
    const bus = getTransportCalculationById("bus-sibulao", travelers);
    const habal = getTransportCalculationById("habal-habal", travelers);
    const total = (bus?.groupCostTypical ?? 80 * travelers) * 2 + (habal?.groupCostTypical ?? 400);
    return `Rural Bus + Habal-habal (~${formatPHP(total)} roundtrip)`;
  }

  if (entry.associatedBoatId) {
    const boat = getTransportCalculationById(entry.associatedBoatId, travelers);
    if (boat) {
      return `${boat.option.name} (~${formatPHP(boat.perPersonTypical)}/pax shared)`;
    }
  }

  const land = chooseBestLandTransportForGroup(
    entry.recommendedTransportIds,
    travelers,
    perPersonBudget,
  );
  if (!land) return "Jeepney (~₱15/pax) or short tricycle";
  return `${land.option.name} (~${formatPHP(land.perPersonTypical)}/pax)`;
}

function entryToChatStop(
  entry: TourismEntry,
  stopNumber: number,
  slot: ItinerarySlot,
  travelers: number,
  perPersonBudget: number,
  reason: string,
): ChatStopSuggestion {
  const { groupCost, perPersonCost } = computeEntryEstimatedCost(entry, travelers);
  return {
    stopNumber,
    destinationId: entry.id,
    name: entry.name,
    category: entry.category,
    slot,
    location: entry.location,
    estimatedGroupCost: groupCost,
    estimatedPerPersonCost: perPersonCost,
    transitHint: buildTransitHint(entry, travelers, perPersonBudget),
    reason,
  };
}

function itineraryItemsToChatStops(items: ItineraryItem[]): ChatStopSuggestion[] {
  return items.slice(0, 4).map((item, idx) => ({
    stopNumber: idx + 1,
    destinationId: item.destinationId,
    name: item.title,
    category: item.category,
    slot: item.slot,
    location: item.location,
    estimatedGroupCost: item.estimatedGroupCost,
    estimatedPerPersonCost: item.estimatedPerPersonCost,
    transitHint: item.transportationNotes.split("—")[0]?.trim() || "Local transit",
    reason: `Day ${item.day} • ${item.slot} stop in your saved itinerary`,
  }));
}

export function generateCrabbyChatResponse(input: CrabbyChatInput): CrabbyChatReply {
  const message = input.message.trim();
  const lower = message.toLowerCase();
  const basePrefs = input.prefs ?? getDefaultPresetPreferences("barkada");
  const savedItinerary = input.itinerary ?? [];
  const savedBudget = input.budget ?? null;

  // 1. User asking about their existing saved itinerary
  if (
    savedItinerary.length > 0 &&
    /\b(?:my itinerary|my plan|my stops|current trip|explain.*plan|what is stop|save money|trim|over budget)\b/.test(
      lower,
    )
  ) {
    const stops = itineraryItemsToChatStops(savedItinerary);
    const totalGroup = savedBudget?.totalGroupExpenses ??
      savedItinerary.reduce((acc, item) => acc + item.estimatedGroupCost, 0);
    const perPerson = savedBudget?.estimatedIndividualExpenses ??
      Math.round(totalGroup / Math.max(1, basePrefs.travelers));

    if (/\b(?:save|trim|cheaper|reduce|budget)\b/.test(lower) && savedBudget?.cheaperAlternatives.length) {
      const topSwap = savedBudget.cheaperAlternatives[0];
      return {
        text: `Here's how to stretch your pesos on your current ${basePrefs.travelers}-pax trip (${formatPHP(totalGroup)} est.): ${topSwap.title} — ${topSwap.description} (potential savings ~${formatPHP(topSwap.potentialSavings)}). Below is your current Stop 1 → Stop ${stops.length} lineup:`,
        stops,
        totalGroupEstimate: totalGroup,
        totalPerPersonEstimate: perPerson,
        followUpPrompts: [
          "Plan a free heritage & sunset route",
          "Best cheap eats under ₱150",
          "Compare jeepney vs pakyaw tricycle",
        ],
        modeLabel: "Budget Optimizer",
      };
    }

    return {
      text: `¡Listo! Your saved Zamboanga route starts at Stop 1 (${savedItinerary[0].title}) and covers ${savedItinerary.length} stops across ${basePrefs.durationDays} day${basePrefs.durationDays > 1 ? "s" : ""}. Estimated total is ${formatPHP(totalGroup)} (${formatPHP(perPerson)}/pax).`,
      stops,
      totalGroupEstimate: totalGroup,
      totalPerPersonEstimate: perPerson,
      followUpPrompts: [
        "How can I save money on this plan?",
        "Add a sunset or dessert stop",
        "Check transport for my stops",
      ],
      modeLabel: "Live Itinerary Guide",
    };
  }

  // 2. Specific transport / fare question
  if (/\b(?:how to get|transport|fare|boat|jeepney|tricycle|pakyaw|habal|bus|commute)\b/.test(lower)) {
    const { prefs } = parsePromptOverrides(message, basePrefs);
    const { perPersonBudget } = getBudgetTotals(prefs);

    if (/\bmerloquet|falls|sibulao\b/.test(lower)) {
      const bus = getTransportCalculationById("bus-sibulao", prefs.travelers);
      const habal = getTransportCalculationById("habal-habal", prefs.travelers);
      const merloquet = ZAMBOANGA_DESTINATIONS.find((d) => d.id === "merloquet-falls")!;
      const pyanggang = ZAMBOANGA_RESTAURANTS.find((r) => r.id === "downtown-halal-pyanggang")!;
      const busCost = (bus?.groupCostTypical ?? 80 * prefs.travelers) * 2;
      const habalCost = habal?.groupCostTypical ?? 400;

      return {
        text: `For ${prefs.travelers} traveler${prefs.travelers > 1 ? "s" : ""} going to Merloquet Falls: take the Rural Bus from Divisoria Terminal to Sibulao (~${formatPHP(busCost)} roundtrip group), then ${habal?.unitsNeeded ?? 1} habal-habal motorcycle (~${formatPHP(habalCost)} roundtrip waiting). Leave by 7:00 AM and confirm your afternoon bus back!`,
        stops: [
          entryToChatStop(
            merloquet,
            1,
            "Morning",
            prefs.travelers,
            perPersonBudget,
            "Morning cascade swim — leave early for smooth upland transit",
          ),
          entryToChatStop(
            pyanggang,
            2,
            "Lunch",
            prefs.travelers,
            perPersonBudget,
            "Hearty downtown Halal rice meal once back in the city",
          ),
        ],
        followUpPrompts: [
          "Plan a 1-day nature & waterfalls trip",
          "Compare Sta. Cruz Island vs Merloquet Falls",
          "What should I pack for Merloquet?",
        ],
        modeLabel: "Transit Calculator",
      };
    }

    if (/\b(?:sta\.?\s*cruz|pink beach|once islas|island)\b/.test(lower)) {
      const isOnceIslas = /\bonce islas\b/.test(lower);
      const boatId = isOnceIslas ? "boat-once-islas" : "boat-sta-cruz";
      const destId = isOnceIslas ? "once-islas" : "sta-cruz-island";
      const boat = getTransportCalculationById(boatId, prefs.travelers);
      const dest = ZAMBOANGA_DESTINATIONS.find((d) => d.id === destId)!;
      const paseo = ZAMBOANGA_DESTINATIONS.find((d) => d.id === "paseo-del-mar")!;
      const knicker = ZAMBOANGA_RESTAURANTS.find((r) => r.id === "paseo-knickerbocker-bar")!;

      return {
        text: boat
          ? `${boat.option.name} fits up to ${boat.option.capacity} pax per boat. For ${prefs.travelers} traveler${prefs.travelers > 1 ? "s" : ""}, you need ${boat.unitsNeeded} boat${boat.unitsNeeded > 1 ? "s" : ""} (~${formatPHP(boat.groupCostTypical)} total, splitting to ~${formatPHP(boat.perPersonTypical)}/pax). ${boat.option.pakyawExplanation ?? ""}`
          : "Register at the tourism desk before boarding your island boat.",
        stops: [
          entryToChatStop(
            dest,
            1,
            "Morning",
            prefs.travelers,
            perPersonBudget,
            "Primary island excursion — register early for morning departure",
          ),
          entryToChatStop(
            knicker,
            2,
            "Afternoon",
            prefs.travelers,
            perPersonBudget,
            "Cool down with Zamboanga's signature Knickerbocker back at the boulevard",
          ),
          entryToChatStop(
            paseo,
            3,
            "Evening",
            prefs.travelers,
            perPersonBudget,
            "Free sunset promenade right beside the Basilan Strait",
          ),
        ],
        followUpPrompts: [
          "Add seafood dinner after Pink Beach",
          "What if we have a shellfish allergy?",
          "Build a 2-day barkada island plan",
        ],
        modeLabel: "Boat & Split Math",
      };
    }

    const jeep = TRANSPORTATION_OPTIONS.find((t) => t.id === "jeepney")!;
    const pakyaw = TRANSPORTATION_OPTIONS.find((t) => t.id === "tricycle-pakyaw")!;
    const pakyawPerPax = Math.round(pakyaw.estimatedCostTypical / Math.max(1, Math.min(4, prefs.travelers)));
    return {
      text: `City transit tip for ${prefs.travelers} pax: Public Jeepneys cost ~${formatPHP(jeep.estimatedCostTypical)}/person along main corridors (Downtown, Canelar, Tetuan, Pasonanca, Calarian). For 3–4 travelers, a chartered "pakyaw" tricycle (~${formatPHP(pakyaw.estimatedCostTypical)} total, ~${formatPHP(pakyawPerPax)}/pax) gives door-to-door convenience for almost the same price!`,
      stops: [],
      followUpPrompts: [
        "How much is the boat to Sta. Cruz Island?",
        "How do I get to Merloquet Falls?",
        "Plan a jeepney-friendly Stop 1 → Stop 2 → Stop 3 route",
      ],
      modeLabel: "Local Fare Guide",
    };
  }

  // 3. Food safety / Allergies / Halal / Satti / Dining focus
  if (
    /\b(?:allergy|allergic|halal|vegetarian|vegan|food|eat|satti|curacha|knickerbocker|pyanggang|safe)\b/.test(
      lower,
    ) &&
    !/\b(?:beach|island|falls|merloquet|fort|yakan|full trip|itinerary)\b/.test(lower)
  ) {
    const { prefs } = parsePromptOverrides(message, basePrefs);
    const { perPersonBudget } = getBudgetTotals(prefs);

    const safeFoods = ZAMBOANGA_RESTAURANTS.filter((entry) => {
      const safety = evaluateFoodSafety(
        entry,
        prefs.allergies,
        prefs.customAllergy,
        prefs.dietaryPreference,
      );
      return !safety.excluded;
    });

    const selectedFoods = safeFoods.slice(0, 3);
    const allergyLabel =
      prefs.allergies.length > 0
        ? `excluding ${prefs.allergies.join(", ")}`
        : prefs.dietaryPreference !== "No Specific Preference"
          ? `matching ${prefs.dietaryPreference}`
          : "for a classic Zamboanga food crawl";

    if (selectedFoods.length === 0) {
      return {
        text: `With your current dietary filters (${prefs.allergies.join(", ") || prefs.dietaryPreference}), no restaurant in our provisional list cleared all checks automatically. Always verify ingredients and cross-contact directly with local kitchens, or pair free sightseeing like Fort Pilar and Paseo del Mar with packed snacks.`,
        stops: [],
        followUpPrompts: [
          "Plan a free heritage & sightseeing route",
          "Show Halal food options",
        ],
        modeLabel: "Allergy & Dietary Guard",
      };
    }

    const slots: ItinerarySlot[] = ["Morning", "Lunch", "Afternoon"];
    const stops = selectedFoods.map((food, idx) =>
      entryToChatStop(
        food,
        idx + 1,
        slots[idx] ?? "Lunch",
        prefs.travelers,
        perPersonBudget,
        food.shortDescription,
      ),
    );
    const totalGroup = stops.reduce((s, x) => s + x.estimatedGroupCost, 0);

    return {
      text: `Here is a sequential Stop 1 → Stop ${stops.length} Zamboanga food trail ${allergyLabel} (estimated ~${formatPHP(totalGroup)} for ${prefs.travelers} pax). Note: always double-check sauces and shared grills on-site.`,
      stops,
      totalGroupEstimate: totalGroup,
      totalPerPersonEstimate: Math.round(totalGroup / Math.max(1, prefs.travelers)),
      followUpPrompts: [
        "Add a sightseeing stop after lunch",
        "Filter out shellfish allergies",
        "Show me the cheapest satti breakfast",
      ],
      modeLabel: "Culinary Concierge",
    };
  }

  // 4. General Stop 1 -> Stop 2 -> Stop 3 Route Recommendation Engine
  const { prefs, mentionedTopics } = parsePromptOverrides(message, basePrefs);
  const { totalGroupBudget, perPersonBudget } = getBudgetTotals(prefs);
  const recResult = generateRecommendations(prefs);
  const generated = generateItinerary(prefs, recResult.recommendations);
  const allEntries = getAllTourismEntries();

  const day1Stops = generated.filter((item) => item.day === 1).slice(0, 4);
  const chosenItems = day1Stops.length > 0 ? day1Stops : generated.slice(0, 3);

  const stops: ChatStopSuggestion[] = chosenItems.map((item, idx) => {
    const entry = allEntries.find((e) => e.id === item.destinationId);
    const rec = recResult.recommendations.find((r) => r.id === item.destinationId);
    return {
      stopNumber: idx + 1,
      destinationId: item.destinationId,
      name: item.title,
      category: item.category,
      slot: item.slot,
      location: item.location,
      estimatedGroupCost: item.estimatedGroupCost,
      estimatedPerPersonCost: item.estimatedPerPersonCost,
      transitHint: entry
        ? buildTransitHint(entry, prefs.travelers, perPersonBudget)
        : "Jeepney or tricycle",
      reason: rec?.reason ?? `Scheduled for Day ${item.day} (${item.slot}).`,
    };
  });

  if (stops.length === 0) {
    const fort = ZAMBOANGA_DESTINATIONS.find((d) => d.id === "fort-pilar")!;
    const paseo = ZAMBOANGA_DESTINATIONS.find((d) => d.id === "paseo-del-mar")!;
    const satti = ZAMBOANGA_RESTAURANTS.find((r) => r.id === "andys-satti")!;
    const fallbackStops = [
      entryToChatStop(fort, 1, "Morning", prefs.travelers, perPersonBudget, "Free 17th-century Spanish fort & shrine"),
      entryToChatStop(satti, 2, "Lunch", prefs.travelers, perPersonBudget, "Iconic budget-friendly Zamboanga satti"),
      entryToChatStop(paseo, 3, "Afternoon", prefs.travelers, perPersonBudget, "Free seaside promenade for sunset"),
    ];
    return {
      text: `Your ${formatPHP(totalGroupBudget)} budget for ${prefs.travelers} pax is super tight, so Crabby built a ultra-frugal Stop 1 → Stop 3 route centered on free landmarks and low-cost satti!`,
      stops: fallbackStops,
      totalGroupEstimate: fallbackStops.reduce((s, x) => s + x.estimatedGroupCost, 0),
      totalPerPersonEstimate: Math.round(
        fallbackStops.reduce((s, x) => s + x.estimatedGroupCost, 0) /
          Math.max(1, prefs.travelers),
      ),
      followUpPrompts: [
        "Try a ₱4,000 barkada island plan",
        "How much is a jeepney fare?",
      ],
      modeLabel: "Frugal Route Builder",
    };
  }

  const totalStopGroup = stops.reduce((sum, s) => sum + s.estimatedGroupCost, 0);
  const topicText =
    mentionedTopics.length > 0 ? ` (${mentionedTopics.join(", ")})` : "";

  return {
    text: `¡Vamos! Here is your recommended Stop 1 → Stop ${stops.length} Zamboanga route${topicText} for ${prefs.travelers} traveler${prefs.travelers > 1 ? "s" : ""} within ${formatPHP(totalGroupBudget)}:`,
    stops,
    totalGroupEstimate: totalStopGroup,
    totalPerPersonEstimate: Math.round(totalStopGroup / Math.max(1, prefs.travelers)),
    followUpPrompts: [
      "What if we have a shellfish allergy?",
      "Explain the boat & tricycle math",
      "Plan a free heritage & sunset route",
    ],
    modeLabel: "Smart Stop Sequencer",
  };
}
