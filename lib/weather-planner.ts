import {
  assessDayWeather,
  getOutdoorProfile,
  getWeatherLabel,
  weatherForDay,
  type DayWeather,
  type OutdoorKind,
} from "@/lib/weather";
import type { ItineraryItem, ItinerarySlot } from "@/types/recommendation";

const SLOT_ORDER: Record<ItinerarySlot, number> = {
  Morning: 0,
  Lunch: 1,
  Afternoon: 2,
  Evening: 3,
};

const MOVABLE_KINDS: OutdoorKind[] = ["island", "waterfall"];

export interface WeatherMove {
  destinationId: string;
  destinationName: string;
  fromDay: number;
  toDay: number;
  fromDateISO: string;
  toDateISO: string;
  fromLabel: string;
  toLabel: string;
  reason: string;
  kind: OutdoorKind;
}

export interface WeatherOptimizationResult {
  items: ItineraryItem[];
  moves: WeatherMove[];
}

function sortItems(items: ItineraryItem[]): ItineraryItem[] {
  return [...items].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day;
    return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
  });
}

function scoreForDay(
  weatherDays: DayWeather[],
  day: number,
  kind: OutdoorKind,
): number {
  const weather = weatherForDay(weatherDays, day);
  if (!weather) return 50;
  return assessDayWeather(weather)[kind].score;
}

function otherKind(kind: OutdoorKind): OutdoorKind {
  return kind === "island" ? "waterfall" : "island";
}

function trackKind(
  dayKinds: Map<number, Set<OutdoorKind>>,
  day: number,
  kind: OutdoorKind,
  action: "add" | "remove",
): void {
  const set = dayKinds.get(day) ?? new Set<OutdoorKind>();
  if (action === "add") set.add(kind);
  else set.delete(kind);
  dayKinds.set(day, set);
}

/**
 * Moves island and waterfall stops onto the best-weather day in the same trip.
 * It prefers free slots, otherwise swaps with a non-outdoor stop so the number
 * of stops per day stays stable. Only meaningful improvements are applied.
 */
export function optimizeItineraryForWeather(
  itinerary: ItineraryItem[],
  weatherDays: DayWeather[],
  durationDays: number,
): WeatherOptimizationResult {
  if (weatherDays.length === 0 || itinerary.length === 0) {
    return { items: sortItems(itinerary), moves: [] };
  }

  const working = itinerary.map((item) => ({ ...item }));
  const maxItemDay = Math.max(1, ...working.map((item) => item.day));
  const dayCount = Math.min(
    7,
    Math.max(1, durationDays || 1, maxItemDay, weatherDays.length),
  );

  const dayKinds = new Map<number, Set<OutdoorKind>>();
  for (let day = 1; day <= dayCount; day++) {
    dayKinds.set(day, new Set<OutdoorKind>());
  }
  for (const item of working) {
    const profile = getOutdoorProfile(item.destinationId);
    if (profile && item.day <= dayCount) {
      trackKind(dayKinds, item.day, profile.kind, "add");
    }
  }

  const candidates = working
    .filter((item) => {
      const profile = getOutdoorProfile(item.destinationId);
      return Boolean(profile && MOVABLE_KINDS.includes(profile.kind));
    })
    .map((item) => ({
      item,
      kind: getOutdoorProfile(item.destinationId)?.kind as OutdoorKind,
      score: scoreForDay(
        weatherDays,
        item.day,
        getOutdoorProfile(item.destinationId)?.kind as OutdoorKind,
      ),
    }))
    .sort((a, b) => a.score - b.score || a.item.day - b.item.day);

  const moves: WeatherMove[] = [];
  const movedDestinationIds = new Set<string>();

  for (const candidate of candidates) {
    if (movedDestinationIds.has(candidate.item.destinationId)) continue;
    const item = candidate.item;
    const kind = candidate.kind;
    const fromDay = item.day;
    const currentScore = scoreForDay(weatherDays, fromDay, kind);

    const targetOptions: Array<{
      day: number;
      effectiveScore: number;
      hasConflict: boolean;
    }> = [];

    for (let day = 1; day <= dayCount; day++) {
      if (day === fromDay) continue;
      if (
        working.some(
          (other) =>
            other.day === day &&
            other.destinationId === item.destinationId,
        )
      ) {
        continue;
      }

      const kinds = dayKinds.get(day) ?? new Set<OutdoorKind>();
      const hasConflict = !kinds.has(kind) && kinds.has(otherKind(kind));
      const alreadyHasSameKind = kinds.has(kind);
      const rawScore = scoreForDay(weatherDays, day, kind);
      const effectiveScore =
        rawScore - (hasConflict ? 30 : 0) - (alreadyHasSameKind ? 8 : 0);

      targetOptions.push({ day, effectiveScore, hasConflict });
    }

    targetOptions.sort((a, b) => b.effectiveScore - a.effectiveScore);

    for (const target of targetOptions) {
      if (target.effectiveScore < currentScore + 12) break;
      if (target.hasConflict) continue;

      const slotOccupant = working.find(
        (other) => other.day === target.day && other.slot === item.slot,
      );

      if (!slotOccupant) {
        trackKind(dayKinds, fromDay, kind, "remove");
        item.day = target.day;
        trackKind(dayKinds, item.day, kind, "add");
      } else {
        if (slotOccupant.expenseCategory === "accommodation") continue;

        const swapCandidates = working
          .filter(
            (other) =>
              other.day === target.day &&
              other.id !== item.id &&
              other.expenseCategory !== "accommodation" &&
              !getOutdoorProfile(other.destinationId),
          )
          .sort((a, b) => {
            const foodRank =
              Number(a.expenseCategory === "food") -
              Number(b.expenseCategory === "food");
            if (foodRank !== 0) return foodRank;
            return SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot];
          });

        const swapTarget = swapCandidates[0];
        if (!swapTarget) continue;

        const swapKind = getOutdoorProfile(swapTarget.destinationId)?.kind;
        trackKind(dayKinds, fromDay, kind, "remove");
        trackKind(dayKinds, target.day, kind, "remove");
        if (swapKind) trackKind(dayKinds, target.day, swapKind, "remove");

        const itemSlot = item.slot;
        item.day = target.day;
        item.slot = swapTarget.slot;
        swapTarget.day = fromDay;
        swapTarget.slot = itemSlot;

        trackKind(dayKinds, item.day, kind, "add");
        if (swapKind) trackKind(dayKinds, fromDay, swapKind, "add");
      }

      const toDay = item.day;
      const fromWeather = weatherForDay(weatherDays, fromDay);
      const toWeather = weatherForDay(weatherDays, toDay);
      const fromLabel = fromWeather
        ? getWeatherLabel(fromWeather.kind)
        : "Mixed skies";
      const toLabel = toWeather
        ? getWeatherLabel(toWeather.kind)
        : "better skies";
      const kindLabel = kind === "island" ? "island hopping" : "the waterfall";

      moves.push({
        destinationId: item.destinationId,
        destinationName: item.destinationName,
        fromDay,
        toDay,
        fromDateISO: fromWeather?.dateISO ?? "",
        toDateISO: toWeather?.dateISO ?? "",
        fromLabel,
        toLabel,
        kind,
        reason: `${fromLabel} on Day ${fromDay}; ${toLabel.toLowerCase()} on Day ${toDay} is a better window for ${kindLabel}.`,
      });

      movedDestinationIds.add(item.destinationId);
      break;
    }
  }

  return { items: sortItems(working), moves };
}
