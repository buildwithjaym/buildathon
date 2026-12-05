import { createItineraryItemByDestinationId } from "@/lib/itinerary-generator";
import { generateRecommendations } from "@/lib/recommendation-engine";
import { isValidISODate } from "@/lib/trip-dates";
import type { ItineraryItem, ItinerarySlot } from "@/types/recommendation";
import type {
  Allergen,
  BudgetMode,
  BudgetTier,
  DietaryPreference,
  ServiceNeeded,
  TravelerPreset,
  TravelInterest,
  TripPreferences,
} from "@/types/trip";

export const SHARE_PARAM = "share";
const SHARE_VERSION = 1;

const SLOTS: ItinerarySlot[] = ["Morning", "Lunch", "Afternoon", "Evening"];

const TRAVEL_INTERESTS: TravelInterest[] = [
  "Beach and Island",
  "History and Culture",
  "Food Trip",
  "Nature and Adventure",
  "Waterfalls",
  "Local Experiences",
  "Family-Friendly Activities",
];

const SERVICES: ServiceNeeded[] = [
  "Tourist Attractions",
  "Transportation Guide",
  "Restaurants and Food",
  "Hotels and Accommodation",
  "Activities and Experiences",
];

const ALLERGENS: Allergen[] = [
  "Peanuts",
  "Tree Nuts",
  "Shellfish",
  "Fish",
  "Dairy",
  "Eggs",
  "Soy",
  "Wheat/Gluten",
];

const TRAVELER_PRESETS: TravelerPreset[] = [
  "solo",
  "couple",
  "barkada",
  "group",
];

const BUDGET_MODES: BudgetMode[] = ["total", "per_person"];

const BUDGET_TIERS: BudgetTier[] = [
  "backpacking",
  "moderate",
  "comfort",
  "custom",
];

const DIETARY_PREFERENCES: DietaryPreference[] = [
  "No Specific Preference",
  "Vegetarian",
  "Vegan",
  "Halal",
  "Pescatarian",
];

type CompactItem = [
  destinationId: string,
  day: number,
  slotIndex: number,
  title?: string,
];

interface CompactPreferences {
  sd?: string;
  d: number;
  t: number;
  tp: TravelerPreset;
  bm: BudgetMode;
  bt: BudgetTier;
  ba: number;
  i: TravelInterest[];
  s: ServiceNeeded[];
  a: Allergen[];
  ca: string;
  dp: DietaryPreference;
}

interface CompactTrip {
  v: number;
  p: CompactPreferences;
  i: CompactItem[];
}

export interface SharedTrip {
  prefs: TripPreferences;
  itinerary: ItineraryItem[];
}

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value: string): string | null {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clampInteger(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, Math.round(numeric)));
}

function pickValue<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function pickValues<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T[] {
  if (!Array.isArray(value)) return [];
  const valid = value.filter(
    (entry): entry is T =>
      typeof entry === "string" &&
      (allowed as readonly string[]).includes(entry),
  );
  return Array.from(new Set(valid));
}

function deriveTravelerPreset(
  travelers: number,
  preset: TravelerPreset,
): TravelerPreset {
  if (TRAVELER_PRESETS.includes(preset)) return preset;
  if (travelers === 1) return "solo";
  if (travelers === 2) return "couple";
  if (travelers <= 5) return "barkada";
  return "group";
}

/**
 * Packs the trip preferences and the stop sequence into a compact,
 * URL-safe string. Costs, transit notes, and safety warnings are rebuilt
 * deterministically from the local data catalog when the link is opened.
 */
export function encodeTripForShare(
  prefs: TripPreferences,
  itinerary: ItineraryItem[],
): string {
  const payload: CompactTrip = {
    v: SHARE_VERSION,
    p: {
      sd: isValidISODate(prefs.startDate) ? prefs.startDate : undefined,
      d: prefs.durationDays,
      t: prefs.travelers,
      tp: prefs.travelerPreset,
      bm: prefs.budgetMode,
      bt: prefs.budgetTier,
      ba: prefs.budgetAmount,
      i: prefs.interests,
      s: prefs.services,
      a: prefs.allergies,
      ca: prefs.customAllergy,
      dp: prefs.dietaryPreference,
    },
    i: itinerary.map((item) => {
      const slotIndex = Math.max(0, SLOTS.indexOf(item.slot));
      const title =
        item.title && item.title !== item.destinationName
          ? item.title
          : undefined;
      return title
        ? [item.destinationId, item.day, slotIndex, title]
        : [item.destinationId, item.day, slotIndex];
    }),
  };

  return toBase64Url(JSON.stringify(payload));
}

export function buildShareUrl(payload: string, origin?: string): string {
  const base =
    origin ??
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base}/results?${SHARE_PARAM}=${payload}`;
}

/**
 * Safely rebuilds a shared trip. Unknown stops are skipped, malformed
 * payloads return null, and preference values are clamped to the ranges
 * the planner supports so a hand-edited URL cannot break the dashboard.
 */
export function decodeSharedTrip(payload: string): SharedTrip | null {
  if (!payload) return null;

  const json = fromBase64Url(payload);
  if (!json) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return null;
  }

  if (!isRecord(parsed) || parsed.v !== SHARE_VERSION) return null;
  if (!isRecord(parsed.p) || !Array.isArray(parsed.i)) return null;

  const compactPrefs = parsed.p;
  const travelers = clampInteger(compactPrefs.t, 1, 20, 1);
  const durationDays = clampInteger(compactPrefs.d, 1, 4, 2);
  const budgetMode = pickValue(compactPrefs.bm, BUDGET_MODES, "total");
  const budgetAmount = clampInteger(
    compactPrefs.ba,
    0,
    10_000_000,
    budgetMode === "total" ? 1000 * travelers : 1000,
  );

  const prefs: TripPreferences = {
    destination: "Zamboanga City",
    startDate: isValidISODate(compactPrefs.sd)
      ? compactPrefs.sd
      : undefined,
    durationDays,
    travelers,
    travelerPreset: deriveTravelerPreset(
      travelers,
      pickValue(compactPrefs.tp, TRAVELER_PRESETS, "group"),
    ),
    budgetMode,
    budgetTier: pickValue(compactPrefs.bt, BUDGET_TIERS, "custom"),
    budgetAmount,
    interests: pickValues(compactPrefs.i, TRAVEL_INTERESTS),
    services: pickValues(compactPrefs.s, SERVICES),
    allergies: pickValues(compactPrefs.a, ALLERGENS),
    customAllergy:
      typeof compactPrefs.ca === "string"
        ? compactPrefs.ca.slice(0, 160)
        : "",
    dietaryPreference: pickValue(
      compactPrefs.dp,
      DIETARY_PREFERENCES,
      "No Specific Preference",
    ),
  };

  const recommendations = generateRecommendations(prefs).recommendations;
  const itinerary: ItineraryItem[] = [];
  const usedKeys = new Set<string>();

  for (const entry of parsed.i) {
    if (!Array.isArray(entry) || entry.length < 3) continue;

    const [rawId, rawDay, rawSlot, rawTitle] = entry;
    if (typeof rawId !== "string" || rawId.length === 0 || rawId.length > 80) {
      continue;
    }

    const day = clampInteger(rawDay, 1, 4, 1);
    const slotIndex = clampInteger(rawSlot, 0, SLOTS.length - 1, 2);
    const slot = SLOTS[slotIndex];

    // Avoid duplicate stops in the same day and slot from malformed links.
    const key = `${day}-${slot}-${rawId}`;
    if (usedKeys.has(key)) continue;

    const item = createItineraryItemByDestinationId(
      rawId,
      day,
      slot,
      prefs,
      recommendations,
    );
    if (!item) continue;

    if (typeof rawTitle === "string" && rawTitle.trim()) {
      item.title = rawTitle.trim().slice(0, 120);
    }

    usedKeys.add(key);
    itinerary.push(item);
  }

  if (parsed.i.length > 0 && itinerary.length === 0) return null;

  return { prefs, itinerary };
}
