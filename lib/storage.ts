import type { SavedChavacanoTranslation } from "@/types/chavacano";
import type { ItineraryItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

const STORAGE_KEYS = {
  PREFERENCES: "crabby_trip_preferences_v1",
  ITINERARY: "crabby_trip_itinerary_v1",
  ITINERARY_PREF_HASH: "crabby_itinerary_pref_hash_v1",
  WEATHER_OPTIMIZED_DATES: "crabby_weather_optimized_dates_v1",
  TRANSLATIONS: "crabby_chavacano_history_v1",
} as const;

const MAX_WEATHER_DATES = 20;
const MAX_SAVED_TRANSLATIONS = 12;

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

export function loadSavedTranslations(): SavedChavacanoTranslation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.TRANSLATIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is SavedChavacanoTranslation => {
      if (!entry || typeof entry !== "object") return false;
      const candidate = entry as Partial<SavedChavacanoTranslation>;
      return (
        typeof candidate.id === "string" &&
        typeof candidate.input === "string" &&
        typeof candidate.chavacano === "string" &&
        (candidate.sourceLanguage === "Tagalog" ||
          candidate.sourceLanguage === "English") &&
        typeof candidate.createdAt === "number"
      );
    });
  } catch {
    return [];
  }
}

export function saveTranslationToHistory(
  entry: Omit<SavedChavacanoTranslation, "id" | "createdAt"> & {
    id?: string;
    createdAt?: number;
  },
): SavedChavacanoTranslation[] {
  if (typeof window === "undefined") return [];
  try {
    const now = entry.createdAt ?? Date.now();
    const saved: SavedChavacanoTranslation = {
      id: entry.id ?? `${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      input: entry.input.trim(),
      chavacano: entry.chavacano.trim(),
      sourceLanguage: entry.sourceLanguage,
      createdAt: now,
    };
    if (!saved.input || !saved.chavacano) return loadSavedTranslations();

    const existing = loadSavedTranslations().filter(
      (item) =>
        !(
          item.input.toLocaleLowerCase() === saved.input.toLocaleLowerCase() &&
          item.chavacano.toLocaleLowerCase() ===
            saved.chavacano.toLocaleLowerCase()
        ),
    );
    const next = [saved, ...existing].slice(0, MAX_SAVED_TRANSLATIONS);
    window.localStorage.setItem(STORAGE_KEYS.TRANSLATIONS, JSON.stringify(next));
    return next;
  } catch {
    return loadSavedTranslations();
  }
}

export function clearSavedTranslations(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.TRANSLATIONS);
  } catch {
    // Ignore
  }
}
