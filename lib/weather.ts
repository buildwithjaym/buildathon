import {
  addDays,
  getTodayISO,
  isValidISODate,
  parseISODate,
} from "@/lib/trip-dates";
import type { ItineraryItem } from "@/types/recommendation";

export const ZAMBOANGA_COORDINATES = {
  latitude: 6.9214,
  longitude: 122.079,
} as const;

/** Open-Meteo publishes a 16-day daily forecast (today + 15 days). */
const FORECAST_WINDOW_DAYS = 15;
const CACHE_TTL_MS = 30 * 60 * 1000;

export type WeatherKind =
  | "clear"
  | "partly-cloudy"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "heavy-rain"
  | "storm"
  | "unknown";

export type WeatherSource = "forecast" | "climatology";
export type SuitabilityLevel = "great" | "okay" | "poor";
export type OutdoorKind = "island" | "waterfall" | "coastal";

export interface DayWeather {
  dateISO: string;
  kind: WeatherKind;
  label: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
  precipitationProbability: number;
  windMaxKmh: number;
  source: WeatherSource;
}

export interface OutdoorSuitability {
  score: number;
  level: SuitabilityLevel;
  label: string;
  note: string;
}

export interface DayWeatherAssessment {
  island: OutdoorSuitability;
  waterfall: OutdoorSuitability;
  coastal: OutdoorSuitability;
  summary: string;
}

export interface OutdoorStopProfile {
  kind: OutdoorKind;
  label: string;
}

export interface WeatherConflict {
  day: number;
  kind: "same-day" | "bad-weather";
  severity: "warning" | "danger";
  title: string;
  message: string;
  destinationIds: string[];
}

export const OUTDOOR_STOP_PROFILES: Record<string, OutdoorStopProfile> = {
  "sta-cruz-island": { kind: "island", label: "Sta. Cruz Island" },
  "once-islas": { kind: "island", label: "Once Islas" },
  "activity-sta-cruz-mangrove": {
    kind: "island",
    label: "Sta. Cruz Mangrove Lagoon",
  },
  "merloquet-falls": { kind: "waterfall", label: "Merloquet Falls" },
  "paseo-del-mar": { kind: "coastal", label: "Paseo del Mar" },
  "activity-vinta-sunset": {
    kind: "coastal",
    label: "Paseo Sunset & Vinta Walk",
  },
};

export function getOutdoorProfile(
  destinationId: string,
): OutdoorStopProfile | null {
  return OUTDOOR_STOP_PROFILES[destinationId] ?? null;
}

export function weatherForDay(
  weatherDays: DayWeather[] | undefined,
  day: number,
): DayWeather | undefined {
  if (!weatherDays || weatherDays.length === 0) return undefined;
  const index = Math.max(0, day - 1);
  return weatherDays[index];
}

export function getWeatherKind(code: number): WeatherKind {
  if (code === 0) return "clear";
  if (code === 1 || code === 2) return "partly-cloudy";
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 95 && code <= 99) return "storm";
  if (code === 65 || code === 82) return "heavy-rain";
  if ((code >= 51 && code <= 57) || code === 80) return "drizzle";
  if ((code >= 61 && code <= 67) || code === 81 || code === 85 || code === 86) {
    return "rain";
  }
  return "unknown";
}

export function getWeatherLabel(kind: WeatherKind): string {
  switch (kind) {
    case "clear":
      return "Sunny";
    case "partly-cloudy":
      return "Partly cloudy";
    case "cloudy":
      return "Cloudy";
    case "fog":
      return "Foggy";
    case "drizzle":
      return "Light rain";
    case "rain":
      return "Rain likely";
    case "heavy-rain":
      return "Heavy rain";
    case "storm":
      return "Thunderstorms";
    default:
      return "Mixed skies";
  }
}

interface BaseScores {
  island: number;
  waterfall: number;
  coastal: number;
}

function getBaseScores(kind: WeatherKind): BaseScores {
  switch (kind) {
    case "clear":
      return { island: 96, waterfall: 78, coastal: 95 };
    case "partly-cloudy":
      return { island: 88, waterfall: 84, coastal: 90 };
    case "cloudy":
      return { island: 74, waterfall: 86, coastal: 78 };
    case "fog":
      return { island: 52, waterfall: 68, coastal: 55 };
    case "drizzle":
      return { island: 54, waterfall: 91, coastal: 56 };
    case "rain":
      return { island: 34, waterfall: 66, coastal: 38 };
    case "heavy-rain":
      return { island: 12, waterfall: 30, coastal: 16 };
    case "storm":
      return { island: 2, waterfall: 8, coastal: 2 };
    default:
      return { island: 60, waterfall: 60, coastal: 60 };
  }
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function levelFromScore(score: number): SuitabilityLevel {
  if (score >= 72) return "great";
  if (score >= 45) return "okay";
  return "poor";
}

function buildSuitability(
  kind: OutdoorKind,
  score: number,
  weather: DayWeather,
): OutdoorSuitability {
  const level = levelFromScore(score);
  const notes: string[] = [];

  if (weather.kind === "storm") notes.push("thunderstorms likely");
  else if (weather.kind === "heavy-rain") notes.push("heavy rain likely");
  else if (weather.kind === "rain") notes.push("rain likely");
  else if (weather.kind === "drizzle") notes.push("light showers possible");
  else if (weather.kind === "clear") notes.push("clear skies");

  if (weather.windMaxKmh >= 35) notes.push("strong winds");
  else if (weather.windMaxKmh >= 27) notes.push("breezy");
  if (weather.tempMaxC >= 34) notes.push("very hot");

  const baseNote = notes.length > 0 ? notes.join(" · ") : weather.label;

  if (kind === "island") {
    if (level === "great") {
      return {
        score,
        level,
        label: "Great for island hopping",
        note: `${baseNote} — good window for boat trips.`,
      };
    }
    if (level === "okay") {
      return {
        score,
        level,
        label: "Okay for boats",
        note: `${baseNote} — pack dry bags and check boat dispatch.`,
      };
    }
    return {
      score,
      level,
      label: "Poor boat weather",
      note: `${baseNote} — postpone island hopping if possible.`,
    };
  }

  if (kind === "waterfall") {
    if (level === "great") {
      return {
        score,
        level,
        label: "Great waterfall flow",
        note: `${baseNote} — strong cascade, but rocks stay slippery.`,
      };
    }
    if (level === "okay") {
      return {
        score,
        level,
        label: "Waterfall okay",
        note: `${baseNote} — use non-slip footwear and watch the trail.`,
      };
    }
    return {
      score,
      level,
      label: "Avoid the falls",
      note: `${baseNote} — flash-flood and slippery-trail risk.`,
    };
  }

  if (level === "great") {
    return {
      score,
      level,
      label: "Great for a coastal walk",
      note: `${baseNote} — good sunset-walk conditions.`,
    };
  }
  if (level === "okay") {
    return {
      score,
      level,
      label: "Coastal walk okay",
      note: `${baseNote} — bring an umbrella just in case.`,
    };
  }
  return {
    score,
    level,
    label: "Stormy waterfront",
    note: `${baseNote} — keep the promenade stop short or indoors.`,
  };
}

export function assessDayWeather(weather: DayWeather): DayWeatherAssessment {
  const base = getBaseScores(weather.kind);

  const windPenalty =
    weather.windMaxKmh >= 35
      ? { island: 25, waterfall: 5, coastal: 15 }
      : weather.windMaxKmh >= 27
        ? { island: 12, waterfall: 3, coastal: 8 }
        : { island: 0, waterfall: 0, coastal: 0 };

  const rainPenalty =
    weather.precipitationMm >= 20
      ? { island: 25, waterfall: 30, coastal: 20 }
      : weather.precipitationMm >= 10
        ? { island: 18, waterfall: 18, coastal: 14 }
        : weather.precipitationMm >= 5
          ? { island: 12, waterfall: 8, coastal: 10 }
          : { island: 0, waterfall: 0, coastal: 0 };

  const heatPenalty = weather.tempMaxC >= 34 ? 4 : 0;

  const island = buildSuitability(
    "island",
    clampScore(
      base.island - windPenalty.island - rainPenalty.island - heatPenalty,
    ),
    weather,
  );
  const waterfall = buildSuitability(
    "waterfall",
    clampScore(
      base.waterfall - windPenalty.waterfall - rainPenalty.waterfall,
    ),
    weather,
  );
  const coastal = buildSuitability(
    "coastal",
    clampScore(
      base.coastal - windPenalty.coastal - rainPenalty.coastal - heatPenalty,
    ),
    weather,
  );

  const summary =
    island.level === "great"
      ? "A strong day for island hopping."
      : waterfall.level === "great"
        ? "A strong day for the falls."
        : island.level === "poor" && waterfall.level === "poor"
          ? "Keep outdoor plans flexible today."
          : "Mixed conditions — plan a flexible outdoor window.";

  return { island, waterfall, coastal, summary };
}

interface SeasonalProfile {
  kind: WeatherKind;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
  precipitationProbability: number;
  windMaxKmh: number;
}

const SEASONAL_PROFILES: SeasonalProfile[] = [
  // January → December, based on Zamboanga's tropical wet/dry rhythm.
  { kind: "partly-cloudy", weatherCode: 2, tempMaxC: 31, tempMinC: 24, precipitationMm: 1.2, precipitationProbability: 35, windMaxKmh: 18 },
  { kind: "clear", weatherCode: 0, tempMaxC: 31, tempMinC: 24, precipitationMm: 0.6, precipitationProbability: 25, windMaxKmh: 16 },
  { kind: "clear", weatherCode: 0, tempMaxC: 32, tempMinC: 24, precipitationMm: 0.5, precipitationProbability: 22, windMaxKmh: 15 },
  { kind: "partly-cloudy", weatherCode: 2, tempMaxC: 32, tempMinC: 25, precipitationMm: 1.4, precipitationProbability: 30, windMaxKmh: 14 },
  { kind: "partly-cloudy", weatherCode: 2, tempMaxC: 32, tempMinC: 25, precipitationMm: 3.2, precipitationProbability: 45, windMaxKmh: 16 },
  { kind: "rain", weatherCode: 61, tempMaxC: 31, tempMinC: 25, precipitationMm: 7.5, precipitationProbability: 60, windMaxKmh: 18 },
  { kind: "rain", weatherCode: 61, tempMaxC: 31, tempMinC: 25, precipitationMm: 9, precipitationProbability: 65, windMaxKmh: 20 },
  { kind: "rain", weatherCode: 61, tempMaxC: 31, tempMinC: 25, precipitationMm: 9, precipitationProbability: 65, windMaxKmh: 20 },
  { kind: "rain", weatherCode: 61, tempMaxC: 31, tempMinC: 25, precipitationMm: 9.5, precipitationProbability: 68, windMaxKmh: 19 },
  { kind: "rain", weatherCode: 61, tempMaxC: 31, tempMinC: 25, precipitationMm: 8.5, precipitationProbability: 65, windMaxKmh: 18 },
  { kind: "partly-cloudy", weatherCode: 2, tempMaxC: 31, tempMinC: 25, precipitationMm: 4, precipitationProbability: 55, windMaxKmh: 17 },
  { kind: "partly-cloudy", weatherCode: 2, tempMaxC: 31, tempMinC: 24, precipitationMm: 3, precipitationProbability: 48, windMaxKmh: 18 },
];

/**
 * A transparent seasonal estimate used when the trip is beyond Open-Meteo's
 * forecast window or when the network is unavailable.
 */
export function getSeasonalForecast(dateISO: string): DayWeather {
  const date = parseISODate(dateISO);
  const monthIndex = date ? date.getUTCMonth() : 0;
  const profile = SEASONAL_PROFILES[monthIndex];

  return {
    dateISO,
    kind: profile.kind,
    label: `${getWeatherLabel(profile.kind)} (typical)`,
    weatherCode: profile.weatherCode,
    tempMaxC: profile.tempMaxC,
    tempMinC: profile.tempMinC,
    precipitationMm: profile.precipitationMm,
    precipitationProbability: profile.precipitationProbability,
    windMaxKmh: profile.windMaxKmh,
    source: "climatology",
  };
}

interface OpenMeteoResponse {
  daily?: {
    time?: unknown;
    weather_code?: unknown;
    temperature_2m_max?: unknown;
    temperature_2m_min?: unknown;
    precipitation_sum?: unknown;
    precipitation_probability_max?: unknown;
    wind_speed_10m_max?: unknown;
  };
}

interface CachedForecast {
  fetchedAt: number;
  days: Map<string, DayWeather>;
}

const forecastCache = new Map<string, CachedForecast>();

function asNumberArray(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => Number(entry));
}

function roundOr(value: number, fallback: number, digits = 0): number {
  if (!Number.isFinite(value)) return fallback;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export interface FetchTripWeatherOptions {
  signal?: AbortSignal;
  now?: Date;
  forceRefresh?: boolean;
}

async function requestOpenMeteo(
  startDate: string,
  endDate: string,
  signal?: AbortSignal,
): Promise<Map<string, DayWeather>> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(ZAMBOANGA_COORDINATES.latitude));
  url.searchParams.set("longitude", String(ZAMBOANGA_COORDINATES.longitude));
  url.searchParams.set(
    "daily",
    [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_speed_10m_max",
    ].join(","),
  );
  url.searchParams.set("timezone", "Asia/Manila");
  url.searchParams.set("start_date", startDate);
  url.searchParams.set("end_date", endDate);

  const response = await fetch(url.toString(), {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Open-Meteo responded with ${response.status}`);
  }

  const payload = (await response.json()) as OpenMeteoResponse;
  const daily = payload.daily;
  const days = new Map<string, DayWeather>();
  if (!daily) return days;

  const times = Array.isArray(daily.time)
    ? daily.time.filter((entry): entry is string => typeof entry === "string")
    : [];
  const codes = asNumberArray(daily.weather_code);
  const tempMax = asNumberArray(daily.temperature_2m_max);
  const tempMin = asNumberArray(daily.temperature_2m_min);
  const precipitation = asNumberArray(daily.precipitation_sum);
  const probability = asNumberArray(daily.precipitation_probability_max);
  const wind = asNumberArray(daily.wind_speed_10m_max);

  times.forEach((dateISO, index) => {
    if (!isValidISODate(dateISO)) return;
    const weatherCode = Number.isFinite(codes[index]) ? codes[index] : 3;
    const kind = getWeatherKind(weatherCode);
    days.set(dateISO, {
      dateISO,
      kind,
      label: getWeatherLabel(kind),
      weatherCode,
      tempMaxC: roundOr(tempMax[index], 31),
      tempMinC: roundOr(tempMin[index], 25),
      precipitationMm: roundOr(precipitation[index], 0, 1),
      precipitationProbability: roundOr(probability[index], 0),
      windMaxKmh: roundOr(wind[index], 15),
      source: "forecast",
    });
  });

  return days;
}

/**
 * Fetches a daily forecast for the requested trip dates and transparently
 * falls back to seasonal estimates for past dates, dates beyond the 16-day
 * forecast window, or network failures. Always resolves, never throws.
 */
export async function fetchTripWeather(
  dates: string[],
  options: FetchTripWeatherOptions = {},
): Promise<DayWeather[]> {
  const uniqueDates = Array.from(
    new Set(dates.filter((date) => isValidISODate(date))),
  ).sort();
  if (uniqueDates.length === 0) return [];

  const result = new Map<string, DayWeather>();
  for (const date of uniqueDates) {
    result.set(date, getSeasonalForecast(date));
  }

  const today = getTodayISO(options.now ?? new Date());
  const forecastEnd = addDays(today, FORECAST_WINDOW_DAYS);
  const forecastDates = uniqueDates.filter(
    (date) => date >= today && date <= forecastEnd,
  );
  if (forecastDates.length === 0) {
    return uniqueDates.map((date) => result.get(date) as DayWeather);
  }

  const startDate = forecastDates[0];
  const endDate = forecastDates[forecastDates.length - 1];
  const cacheKey = `${startDate}:${endDate}`;
  const cached = forecastCache.get(cacheKey);
  if (
    cached &&
    !options.forceRefresh &&
    Date.now() - cached.fetchedAt < CACHE_TTL_MS
  ) {
    for (const [date, day] of cached.days) {
      if (result.has(date)) result.set(date, day);
    }
    return uniqueDates.map((date) => result.get(date) as DayWeather);
  }

  try {
    const days = await requestOpenMeteo(startDate, endDate, options.signal);
    forecastCache.set(cacheKey, { fetchedAt: Date.now(), days });
    for (const [date, day] of days) {
      if (result.has(date)) result.set(date, day);
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }
    // Graceful degradation: keep the seasonal estimates already populated.
  }

  return uniqueDates.map((date) => result.get(date) as DayWeather);
}

export function getWeatherStopAlert(
  item: ItineraryItem,
  weather: DayWeather | undefined,
): { tone: "warning" | "danger"; message: string } | null {
  if (!weather) return null;
  const profile = getOutdoorProfile(item.destinationId);
  if (!profile) return null;

  const assessment = assessDayWeather(weather)[profile.kind];
  if (assessment.level === "poor") {
    return {
      tone: "danger",
      message:
        profile.kind === "island"
          ? `${weather.label} is a poor window for boats. Consider moving ${item.destinationName} to a clearer day.`
          : profile.kind === "waterfall"
            ? `${weather.label} raises flash-flood and slippery-trail risk at ${item.destinationName}. Consider moving this stop.`
            : `${weather.label} may cut this waterfront stop short. Keep an indoor backup nearby.`,
    };
  }

  if (assessment.level === "okay" && profile.kind === "island") {
    return {
      tone: "warning",
      message: `${weather.label} — bring dry bags and confirm boat dispatch before leaving for ${item.destinationName}.`,
    };
  }

  if (assessment.level === "okay" && profile.kind === "waterfall") {
    return {
      tone: "warning",
      message: `${weather.label} can make the trail to ${item.destinationName} slippery. Wear grippy footwear and check barangay access before going.`,
    };
  }

  return null;
}

export function detectWeatherConflicts(
  itinerary: ItineraryItem[],
  weatherDays: DayWeather[],
): WeatherConflict[] {
  if (weatherDays.length === 0) return [];
  const conflicts: WeatherConflict[] = [];
  const days = Array.from(
    new Set(itinerary.map((item) => item.day)),
  ).sort((a, b) => a - b);

  for (const day of days) {
    const dayItems = itinerary.filter((item) => item.day === day);
    const islandItems = dayItems.filter(
      (item) => getOutdoorProfile(item.destinationId)?.kind === "island",
    );
    const waterfallItems = dayItems.filter(
      (item) => getOutdoorProfile(item.destinationId)?.kind === "waterfall",
    );
    const weather = weatherForDay(weatherDays, day);
    if (!weather) continue;
    const assessment = assessDayWeather(weather);

    if (islandItems.length > 0 && waterfallItems.length > 0) {
      conflicts.push({
        day,
        kind: "same-day",
        severity: "danger",
        title: `Day ${day}: boat trip + waterfall in one day`,
        message: `${islandItems[0].destinationName} and ${waterfallItems[0].destinationName} are both long outdoor excursions. Split them across different days so neither gets rushed.`,
        destinationIds: [
          islandItems[0].destinationId,
          waterfallItems[0].destinationId,
        ],
      });
    }

    if (islandItems.length > 0 && assessment.island.level === "poor") {
      conflicts.push({
        day,
        kind: "bad-weather",
        severity: "danger",
        title: `Day ${day}: rough weather for island hopping`,
        message: `${weather.label} and ${weather.windMaxKmh} km/h winds make ${islandItems[0].destinationName} a risky boat day. Crabby can move it to a clearer day.`,
        destinationIds: islandItems.map((item) => item.destinationId),
      });
    }

    if (
      waterfallItems.length > 0 &&
      assessment.waterfall.level === "poor"
    ) {
      conflicts.push({
        day,
        kind: "bad-weather",
        severity: "danger",
        title: `Day ${day}: unsafe waterfall conditions`,
        message: `${weather.label} raises flash-flood risk at ${waterfallItems[0].destinationName}. Move it to a drier day or keep a city backup plan.`,
        destinationIds: waterfallItems.map((item) => item.destinationId),
      });
    }
  }

  return conflicts;
}
