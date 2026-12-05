import { calculateBudgetSummary } from "../lib/budget-calculator";
import {
  CHAVACANO_CATEGORIES,
  CHAVACANO_PHRASES,
  searchChavacanoPhrases,
  translateToChavacano,
} from "../lib/chavacano";
import { generateCrabbyChatResponse } from "../lib/crabby-chat";
import { filterDestinationsForExplore } from "../lib/destination-filter";
import { generateItinerary } from "../lib/itinerary-generator";
import { generateRecommendations } from "../lib/recommendation-engine";
import { decodeSharedTrip, encodeTripForShare } from "../lib/share-trip";
import { addDays, getTripDayDates, isValidISODate } from "../lib/trip-dates";
import { calculateTransportCost } from "../lib/transportation-calculator";
import {
  assessDayWeather,
  detectWeatherConflicts,
  getSeasonalForecast,
  getWeatherKind,
  type DayWeather,
} from "../lib/weather";
import { optimizeItineraryForWeather } from "../lib/weather-planner";
import { getDefaultPresetPreferences } from "../lib/utils";
import { ZAMBOANGA_DESTINATIONS } from "../data/destinations";
import { TRANSPORTATION_OPTIONS } from "../data/transportation";
import type { ItineraryItem, ItinerarySlot } from "../types/recommendation";

function expect(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

function expectEqual<T>(actual: T, expected: T, message: string): void {
  if (actual !== expected) {
    throw new Error(
      `Assertion failed: ${message} (expected ${String(expected)}, got ${String(actual)})`,
    );
  }
}

function makeWeather(
  dateISO: string,
  overrides: Partial<DayWeather> = {},
): DayWeather {
  return {
    dateISO,
    kind: "clear",
    label: "Sunny",
    weatherCode: 0,
    tempMaxC: 31,
    tempMinC: 25,
    precipitationMm: 0,
    precipitationProbability: 10,
    windMaxKmh: 12,
    source: "forecast",
    ...overrides,
  };
}

function makeItem(
  destinationId: string,
  day: number,
  slot: ItinerarySlot,
  overrides: Partial<ItineraryItem> = {},
): ItineraryItem {
  return {
    id: `${destinationId}-${day}-${slot}`,
    day,
    slot,
    title: destinationId,
    destinationId,
    destinationName: destinationId,
    category: "Beach & Island",
    location: "Zamboanga City",
    estimatedGroupCost: 100,
    estimatedPerPersonCost: 20,
    expenseCategory: "entrance_fees",
    isSharedCost: false,
    transportationNotes: "Test transit",
    warnings: [],
    ...overrides,
  };
}

function runAllTests() {
  // TEST 1: Solo Explorer
  const soloPrefs = getDefaultPresetPreferences("solo");
  const soloRecs = generateRecommendations(soloPrefs);
  expect(
    soloRecs.recommendations.length >= 3,
    "Solo Explorer should get >= 3 recommendations",
  );
  expect(
    !soloRecs.recommendations.some((r) => r.id === "once-islas"),
    "Solo Explorer with ₱1,000 budget must exclude Once Islas (₱1,800 boat exceeds budget)",
  );
  const soloItinerary = generateItinerary(soloPrefs, soloRecs.recommendations);
  expect(
    soloItinerary.length >= 2,
    "Solo Explorer itinerary should have >= 2 stops",
  );
  const soloBudget = calculateBudgetSummary(soloPrefs, soloItinerary);
  expectEqual(soloBudget.availableGroupBudget, 1000, "Solo group budget");
  expectEqual(
    soloBudget.isOverBudget,
    false,
    "Solo Explorer itinerary should fit within ₱1,000",
  );

  // TEST 2: Barkada Adventure (5 travelers, 2 days, ₱4,000 total)
  const barkadaPrefs = {
    ...getDefaultPresetPreferences("barkada"),
    startDate: "2026-12-05",
  };
  const barkadaRecs = generateRecommendations(barkadaPrefs);
  const staCruz = barkadaRecs.recommendations.find(
    (r) => r.id === "sta-cruz-island",
  );
  expect(staCruz, "Barkada Adventure should recommend Sta. Cruz Island");
  expectEqual(staCruz.estimatedGroupCost, 1350, "Sta. Cruz group cost (5 pax)");
  expectEqual(
    staCruz.estimatedPerPersonCost,
    270,
    "Sta. Cruz per-person cost (5 pax)",
  );

  const barkadaItinerary = generateItinerary(
    barkadaPrefs,
    barkadaRecs.recommendations,
  );
  const barkadaBudget = calculateBudgetSummary(barkadaPrefs, barkadaItinerary);
  expectEqual(barkadaBudget.travelers, 5, "Barkada traveler count");
  expectEqual(
    barkadaBudget.availableGroupBudget,
    4000,
    "Barkada group budget",
  );
  expectEqual(
    barkadaBudget.availablePerPersonBudget,
    800,
    "Barkada per-person budget",
  );
  expectEqual(
    barkadaBudget.estimatedIndividualExpenses,
    Math.round(barkadaBudget.totalGroupExpenses / 5),
    "Per-person expenses match total / 5",
  );

  // TEST 4: Budget changes & shared boat capacity scaling
  const boatStaCruz = TRANSPORTATION_OPTIONS.find(
    (t) => t.id === "boat-sta-cruz",
  );
  expect(boatStaCruz, "Sta. Cruz boat option must exist");
  const calc10 = calculateTransportCost(boatStaCruz, 10);
  expectEqual(calc10.unitsNeeded, 1, "10 travelers fit in 1 boat");
  expectEqual(calc10.perPersonTypical, 110, "10 travelers per-person boat cost");
  const calc12 = calculateTransportCost(boatStaCruz, 12);
  expectEqual(calc12.unitsNeeded, 2, "12 travelers require 2 boats");
  expectEqual(calc12.groupCostTypical, 2200, "2 boats typical cost");

  // TEST 5: Shellfish allergy exclusion & unverified food notice
  const allergyPrefs = {
    ...getDefaultPresetPreferences("barkada"),
    budgetAmount: 20000,
    allergies: ["Shellfish" as const],
  };
  const allergyRecs = generateRecommendations(allergyPrefs);
  expect(
    !allergyRecs.recommendations.some((r) => r.id === "alavar-seafood"),
    "Alavar Seafood must be excluded when Shellfish allergy is selected",
  );
  expect(
    !allergyRecs.recommendations.some((r) => r.id === "paseo-food-stalls"),
    "Paseo Seafood & Grill Stalls must be excluded when Shellfish allergy is selected",
  );
  const jimmys = allergyRecs.recommendations.find(
    (r) => r.id === "jimmys-satti",
  );
  expect(jimmys, "Jimmy's Satti should remain available");
  expect(
    Boolean(
      jimmys.allergenNotice &&
        jimmys.allergenNotice.toLowerCase().includes("unverified"),
    ),
    "Jimmy's Satti must flag unverified ingredient/cross-contact details",
  );

  // TEST 3 (filter check): Fort Pilar search
  const fortMatches = filterDestinationsForExplore(
    ZAMBOANGA_DESTINATIONS,
    "Fort Pilar",
    "All",
  );
  expectEqual(fortMatches.length, 1, "Fort Pilar search returns 1 match");
  expectEqual(fortMatches[0].id, "fort-pilar", "Fort Pilar ID matches");

  // TEST 6: Crabby AI Chatbot Stop 1 -> Stop 2 -> Stop 3 generation & allergy safety
  const chatRoute = generateCrabbyChatResponse({
    message: "Plan Stop 1 to Stop 3 beach and food route for 5 pax under ₱4000",
  });
  expect(
    chatRoute.stops.length >= 2,
    "Crabby AI chat should return >= 2 sequenced stops",
  );
  expectEqual(chatRoute.stops[0].stopNumber, 1, "First chat stop is Stop 1");
  expectEqual(chatRoute.stops[1].stopNumber, 2, "Second chat stop is Stop 2");

  const chatAllergy = generateCrabbyChatResponse({
    message: "Safe food if I have a shellfish allergy",
  });
  expect(
    !chatAllergy.stops.some((s) => s.destinationId === "alavar-seafood"),
    "Crabby AI chat must exclude Alavar Seafood when shellfish allergy is mentioned",
  );

  // TEST 8: Share link round-trip keeps preferences, stops, and order
  const sharePayload = encodeTripForShare(barkadaPrefs, barkadaItinerary);
  expect(sharePayload.length > 0, "Share payload must not be empty");
  expect(
    /^[A-Za-z0-9_-]+$/.test(sharePayload),
    "Share payload must be URL-safe",
  );

  const sharedTrip = decodeSharedTrip(sharePayload);
  expect(sharedTrip, "Shared payload must decode into a trip");
  expectEqual(sharedTrip.prefs.travelers, 5, "Shared trip keeps traveler count");
  expectEqual(
    sharedTrip.prefs.budgetAmount,
    barkadaPrefs.budgetAmount,
    "Shared trip keeps budget amount",
  );
  expectEqual(
    sharedTrip.itinerary.length,
    barkadaItinerary.length,
    "Shared trip keeps every stop",
  );
  expectEqual(
    sharedTrip.itinerary.map((item) => item.destinationId).join(","),
    barkadaItinerary.map((item) => item.destinationId).join(","),
    "Shared trip keeps the stop order",
  );
  expectEqual(
    sharedTrip.prefs.startDate,
    barkadaPrefs.startDate,
    "Shared trip keeps the trip start date",
  );
  expect(
    decodeSharedTrip("definitely-not-a-crabby-trip") === null,
    "Malformed share payloads must be rejected",
  );

  // TEST 9: Date-aware trip labels roll across month and year boundaries
  expect(isValidISODate("2026-12-05"), "2026-12-05 must be a valid ISO date");
  expect(!isValidISODate("2026-02-30"), "2026-02-30 must be rejected");
  expectEqual(addDays("2026-12-31", 1), "2027-01-01", "Dates roll into a new year");

  const tripDates = getTripDayDates("2026-12-05", 3);
  expectEqual(tripDates.length, 3, "3-day trip returns 3 calendar dates");
  expectEqual(tripDates[0].weekdayShort, "Sat", "2026-12-05 is a Saturday");
  expectEqual(tripDates[1].weekdayShort, "Sun", "Day 2 is a Sunday");
  expectEqual(tripDates[2].weekdayShort, "Mon", "Day 3 is a Monday");
  expectEqual(tripDates[0].fullLabel, "Sat, Dec 5", "Short date label");
  expectEqual(
    getTripDayDates(undefined, 2).length,
    0,
    "No start date means no calendar labels",
  );

  // TEST 10: Weather codes and island/waterfall suitability
  expectEqual(getWeatherKind(0), "clear", "WMO 0 is clear");
  expectEqual(getWeatherKind(65), "heavy-rain", "WMO 65 is heavy rain");
  expectEqual(getWeatherKind(95), "storm", "WMO 95 is a thunderstorm");

  const sunnyWeather = makeWeather("2026-12-05");
  const sunnyAssessment = assessDayWeather(sunnyWeather);
  expectEqual(
    sunnyAssessment.island.level,
    "great",
    "Clear skies are great for islands",
  );
  expectEqual(
    sunnyAssessment.waterfall.level,
    "great",
    "Clear skies are good for waterfalls",
  );

  const stormWeather = makeWeather("2026-12-06", {
    kind: "storm",
    label: "Thunderstorms",
    weatherCode: 95,
    precipitationMm: 32,
    precipitationProbability: 95,
    windMaxKmh: 48,
  });
  const stormAssessment = assessDayWeather(stormWeather);
  expectEqual(
    stormAssessment.island.level,
    "poor",
    "Thunderstorms make boat trips unsafe",
  );
  expectEqual(
    stormAssessment.waterfall.level,
    "poor",
    "Thunderstorms create flash-flood risk at the falls",
  );

  // TEST 11: Beyond the 16-day window degrades to seasonal estimates
  const seasonal = getSeasonalForecast("2027-06-15");
  expectEqual(
    seasonal.source,
    "climatology",
    "Far-future dates use seasonal estimates",
  );
  expect(
    seasonal.label.toLowerCase().includes("typical"),
    "Seasonal estimates are clearly labelled",
  );

  // TEST 12: Weather-aware optimizer moves an island day out of rain
  const optimizerItems = [
    makeItem("sta-cruz-island", 1, "Morning"),
    makeItem("jimmys-satti", 1, "Lunch", { expenseCategory: "food" }),
    makeItem("fort-pilar", 2, "Morning"),
    makeItem("andys-satti", 2, "Lunch", { expenseCategory: "food" }),
  ];
  const optimizerWeather = [
    makeWeather("2026-12-05", {
      kind: "rain",
      label: "Rain likely",
      weatherCode: 61,
      precipitationMm: 12,
      precipitationProbability: 85,
      windMaxKmh: 28,
    }),
    makeWeather("2026-12-06"),
  ];
  const optimized = optimizeItineraryForWeather(
    optimizerItems,
    optimizerWeather,
    2,
  );
  expectEqual(
    optimized.moves.length,
    1,
    "Optimizer should move the rainy island day",
  );
  expectEqual(
    optimized.moves[0].destinationId,
    "sta-cruz-island",
    "Optimizer moves Sta. Cruz Island",
  );
  expectEqual(optimized.moves[0].toDay, 2, "Sta. Cruz moves to the clear day");
  expectEqual(
    optimized.items.find((item) => item.destinationId === "sta-cruz-island")
      ?.day,
    2,
    "Optimized itinerary reflects the island's new day",
  );
  expectEqual(
    optimized.items.filter((item) => item.day === 1).length,
    2,
    "Optimizer keeps the same number of stops per day",
  );

  // TEST 13: Same-day boat + waterfall conflicts are reported
  const conflictItems = [
    makeItem("sta-cruz-island", 1, "Morning"),
    makeItem("merloquet-falls", 1, "Afternoon", {
      category: "Waterfalls",
      destinationName: "Merloquet Falls",
    }),
  ];
  const conflicts = detectWeatherConflicts(conflictItems, [
    makeWeather("2026-12-05"),
  ]);
  expect(
    conflicts.some((conflict) => conflict.kind === "same-day"),
    "Boat + waterfall on one day must be flagged",
  );

  // TEST 14: Curated Tagalog phrase resolves exactly and safely
  const toiletTranslation = translateToChavacano(
    "Saan ang banyo?",
    "Tagalog",
  );
  expectEqual(
    toiletTranslation.chavacano,
    "Donde el baño?",
    "The toilet phrase resolves to the curated Chavacano card",
  );
  expectEqual(
    toiletTranslation.confidence,
    "high",
    "Curated phrases are marked high confidence",
  );
  expectEqual(
    toiletTranslation.method,
    "curated",
    "Curated phrases report the curated method",
  );

  // TEST 15: Curated English phrase includes pronunciation
  const boatFareTranslation = translateToChavacano(
    "How much is the boat fare?",
    "English",
  );
  expectEqual(
    boatFareTranslation.chavacano,
    "De cuanto el pasaje na bote?",
    "The boat-fare phrase resolves to the curated Chavacano card",
  );
  expect(
    Boolean(boatFareTranslation.pronunciation),
    "Curated phrases should include a pronunciation hint",
  );

  // TEST 16: Pattern translation handles new nouns
  const boatPrice = translateToChavacano("Magkano ang bote?", "Tagalog");
  expectEqual(
    boatPrice.chavacano,
    "De cuanto el bote?",
    "The pricing pattern translates a new Tagalog noun",
  );
  expectEqual(
    boatPrice.method,
    "pattern",
    "Pattern translations are labelled as drafts",
  );
  expectEqual(
    boatPrice.confidence,
    "medium",
    "Pattern translations use medium confidence",
  );

  // TEST 17: English place-name pattern
  const islandIntent = translateToChavacano(
    "I want to go to Sta. Cruz Island",
    "English",
  );
  expectEqual(
    islandIntent.chavacano,
    "Quiere yo anda na Isla de Sta. Cruz.",
    "The place-name pattern keeps Sta. Cruz intact",
  );
  expectEqual(
    islandIntent.method,
    "pattern",
    "Generated island sentences are pattern drafts",
  );

  // TEST 18: Numerals normalize before phrase matching
  const tableForTwo = translateToChavacano("Table para sa 2", "Tagalog");
  expectEqual(
    tableForTwo.chavacano,
    "Un mesa para dos persona, favor.",
    "Digits normalize to Tagalog number words before matching",
  );
  expectEqual(
    tableForTwo.method,
    "curated",
    "The numeric table phrase still hits the curated card",
  );

  // TEST 19: Allergy pattern keeps the safety note
  const peanutAllergy = translateToChavacano(
    "I am allergic to peanuts",
    "English",
  );
  expectEqual(
    peanutAllergy.chavacano,
    "Tiene yo alergia na mani.",
    "The allergy pattern translates peanuts",
  );
  expect(
    (peanutAllergy.note ?? "").toLowerCase().includes("allerg"),
    "Allergy drafts must keep the safety note",
  );

  // TEST 20: Cross-language phrasebook fallback
  const crossLanguage = translateToChavacano(
    "Where is the toilet?",
    "Tagalog",
  );
  expectEqual(
    crossLanguage.chavacano,
    "Donde el baño?",
    "English input still matches when Tagalog is selected",
  );
  expectEqual(
    crossLanguage.confidence,
    "high",
    "Cross-language matches remain high confidence",
  );

  // TEST 21: Unknown sentences fail honestly instead of inventing a phrase
  const unknownTranslation = translateToChavacano(
    "Zzzz qqqq xxxx",
    "English",
  );
  expectEqual(
    unknownTranslation.method,
    "none",
    "Unknown sentences return no translation instead of gibberish",
  );
  expectEqual(
    unknownTranslation.chavacano,
    "",
    "Unknown sentences have an empty translation",
  );

  // TEST 22: Phrasebook integrity
  expect(
    CHAVACANO_PHRASES.length >= 90,
    "The phrasebook should ship at least 90 traveler phrases",
  );
  expectEqual(
    CHAVACANO_CATEGORIES.length,
    8,
    "The phrasebook should cover eight travel categories",
  );

  const phraseIds = new Set<string>();
  for (const phrase of CHAVACANO_PHRASES) {
    expect(!phraseIds.has(phrase.id), `Duplicate phrase id: ${phrase.id}`);
    phraseIds.add(phrase.id);
    expect(Boolean(phrase.tagalog.trim()), `Missing Tagalog: ${phrase.id}`);
    expect(Boolean(phrase.english.trim()), `Missing English: ${phrase.id}`);
    expect(Boolean(phrase.chavacano.trim()), `Missing Chavacano: ${phrase.id}`);
    expect(
      CHAVACANO_CATEGORIES.some((category) => category.id === phrase.category),
      `Unknown category on ${phrase.id}`,
    );
  }

  for (const category of CHAVACANO_CATEGORIES) {
    const count = CHAVACANO_PHRASES.filter(
      (phrase) => phrase.category === category.id,
    ).length;
    expect(count >= 5, `Category ${category.id} needs at least 5 phrases`);
  }

  // TEST 23: Search finds curated cards and respects category filters
  const banyoResults = searchChavacanoPhrases("banyo");
  expect(
    banyoResults.some((phrase) => phrase.id === "ess-where-toilet"),
    "Searching for banyo should find the toilet card",
  );

  const transportSearch = searchChavacanoPhrases("boat", "transport");
  expect(
    transportSearch.length >= 2,
    "Transport search should return boat phrases",
  );
  expect(
    transportSearch.every((phrase) => phrase.category === "transport"),
    "Category search must not leak other categories",
  );

  console.log("ALL CRABBY ENGINE TESTS PASSED.");
}

runAllTests();
