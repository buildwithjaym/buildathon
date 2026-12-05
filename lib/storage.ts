import type { ItineraryItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

const STORAGE_KEYS = {
  PREFERENCES: "crabby_trip_preferences_v1",
  ITINERARY: "crabby_trip_itinerary_v1",
  ITINERARY_PREF_HASH: "crabby_itinerary_pref_hash_v1",
  WEATHER_OPTIMIZED_DATES: "crabby_weather_optimized_dates_v1",
} as const;

const MAX_WEATHER_DATES = 20;

export function hashPreferences(prefs: TripPreferences): string {
  return JSON.stringify({
    d: prefs.durationDays,
    t: prefs.travelers,
    bm: prefs.budgetMode,
    ba: prefs.budgetAmount,
    i: [...prefs.interests].sort(),
    s: [...prefs.services].sort(),
    a: [...prefs.allergies].sort(),
    ca: prefs.customAllergy.trim().toLowerCase(),
    dp: prefs.dietaryPreference,
  });
}

export function saveTripPreferences(prefs: TripPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function loadTripPreferences(): TripPreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as TripPreferences;
    if (!parsed || typeof parsed.travelers !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveItinerary(
  items: ItineraryItem[],
  prefHash: string,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.ITINERARY, JSON.stringify(items));
    window.localStorage.setItem(STORAGE_KEYS.ITINERARY_PREF_HASH, prefHash);
  } catch {
    // Ignore storage errors
  }
}

export function loadItinerary(): {
  items: ItineraryItem[];
  prefHash: string | null;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ITINERARY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ItineraryItem[];
    if (!Array.isArray(parsed)) return null;
    const prefHash = window.localStorage.getItem(
      STORAGE_KEYS.ITINERARY_PREF_HASH,
    );
    return { items: parsed, prefHash };
  } catch {
    return null;
  }
}

export function hasWeatherOptimized(startDate: string | undefined): boolean {
  if (typeof window === "undefined" || !startDate) return false;
  try {
    const raw = window.localStorage.getItem(
      STORAGE_KEYS.WEATHER_OPTIMIZED_DATES,
    );
    if (!raw) return false;
    const parsed = JSON.parse(raw) as unknown;
    return (
      Array.isArray(parsed) &&
      parsed.some((entry) => entry === startDate)
    );
  } catch {
    return false;
  }
}

export function markWeatherOptimized(startDate: string | undefined): void {
  if (typeof window === "undefined" || !startDate) return;
  try {
    const raw = window.localStorage.getItem(
      STORAGE_KEYS.WEATHER_OPTIMIZED_DATES,
    );
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    const existing = Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
    const next = [
      ...existing.filter((entry) => entry !== startDate),
      startDate,
    ].slice(-MAX_WEATHER_DATES);
    window.localStorage.setItem(
      STORAGE_KEYS.WEATHER_OPTIMIZED_DATES,
      JSON.stringify(next),
    );
  } catch {
    // Ignore storage errors
  }
}

export function clearTripStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.PREFERENCES);
    window.localStorage.removeItem(STORAGE_KEYS.ITINERARY);
    window.localStorage.removeItem(STORAGE_KEYS.ITINERARY_PREF_HASH);
    window.localStorage.removeItem(STORAGE_KEYS.WEATHER_OPTIMIZED_DATES);
  } catch {
    // Ignore
  }
}
