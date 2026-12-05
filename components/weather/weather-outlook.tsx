"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CloudSun,
  Droplets,
  Mountain,
  RefreshCw,
  Sparkles,
  Undo2,
  Waves,
  Wind,
} from "lucide-react";
import type { ComponentType } from "react";
import { WeatherIcon } from "@/components/weather/weather-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTripDayDates } from "@/lib/trip-dates";
import {
  assessDayWeather,
  detectWeatherConflicts,
  getOutdoorProfile,
  type DayWeather,
  type OutdoorKind,
  type OutdoorSuitability,
} from "@/lib/weather";
import type { WeatherMove } from "@/lib/weather-planner";
import type { ItineraryItem } from "@/types/recommendation";
import { cn } from "@/lib/utils";

interface WeatherOutlookProps {
  startDate?: string;
  durationDays: number;
  itinerary: ItineraryItem[];
  weatherDays: DayWeather[];
  status: "idle" | "loading" | "ready";
  moves: WeatherMove[];
  notice?: string | null;
  canUndo: boolean;
  onOptimize: () => void;
  onUndo: () => void;
  onRefresh: () => void;
  onOpenItinerary?: () => void;
  variant?: "full" | "strip";
}

const LEVEL_STYLES: Record<OutdoorSuitability["level"], string> = {
  great: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  okay: "bg-amber-50 text-amber-900 ring-amber-200",
  poor: "bg-red-50 text-red-800 ring-red-200",
};

const KIND_ICONS: Record<
  OutdoorKind,
  ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  island: Waves,
  waterfall: Mountain,
  coastal: CloudSun,
};

const KIND_LABELS: Record<OutdoorKind, string> = {
  island: "Islands",
  waterfall: "Falls",
  coastal: "Coast",
};

function bestDayBy(
  weatherDays: DayWeather[],
  kind: "island" | "waterfall",
): number | null {
  if (weatherDays.length === 0) return null;
  let bestDay = 1;
  let bestScore = -1;
  weatherDays.forEach((weather, index) => {
    const score = assessDayWeather(weather)[kind].score;
    if (score > bestScore) {
      bestScore = score;
      bestDay = index + 1;
    }
  });
  return bestScore >= 45 ? bestDay : null;
}

interface DayCardProps {
  dayNumber: number;
  date?: ReturnType<typeof getTripDayDates>[number];
  weather?: DayWeather;
  showIsland: boolean;
  showWaterfall: boolean;
  bestIslandDay: number | null;
  bestWaterfallDay: number | null;
  compact?: boolean;
  loading?: boolean;
  index: number;
}

function DayWeatherCard({
  dayNumber,
  date,
  weather,
  showIsland,
  showWaterfall,
  bestIslandDay,
  bestWaterfallDay,
  compact = false,
  loading = false,
  index,
}: DayCardProps) {
  if (!weather) {
    return (
      <div className="animate-weather-in min-w-[190px] rounded-2xl border border-dashed border-border bg-white/70 p-3.5">
        <p className="text-xs font-extrabold text-crabby-black">
          Day {dayNumber}
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {loading ? "Loading forecast…" : "Add a trip date to load weather."}
        </p>
      </div>
    );
  }

  const assessment = assessDayWeather(weather);
  const isBestIsland = bestIslandDay === dayNumber;
  const isBestWaterfall = bestWaterfallDay === dayNumber;

  return (
    <article
      style={{ animationDelay: `${index * 70}ms` }}
      className={cn(
        "animate-weather-in relative overflow-hidden rounded-2xl border bg-white shadow-2xs",
        compact ? "min-w-[190px] p-3" : "p-3.5",
        isBestIsland || isBestWaterfall
          ? "border-emerald-300 ring-1 ring-emerald-200"
          : "border-border",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-extrabold tracking-wide text-crabby-red uppercase">
            Day {dayNumber}
          </p>
          <p className="text-xs font-bold text-crabby-black">
            {date ? date.fullLabel : weather.dateISO}
          </p>
        </div>
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl",
            weather.kind === "clear" || weather.kind === "partly-cloudy"
              ? "bg-amber-50 text-amber-600"
              : weather.kind === "storm" || weather.kind === "heavy-rain"
                ? "bg-red-50 text-red-600"
                : "bg-sky-50 text-sky-600",
          )}
          title={weather.label}
        >
          <WeatherIcon
            kind={weather.kind}
            className="h-5 w-5"
            animated
          />
        </span>
      </div>

      <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
        {weather.label}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-crabby-black">
        <span className="font-mono">
          {Math.round(weather.tempMaxC)}° / {Math.round(weather.tempMinC)}°
        </span>
        <span className="flex items-center gap-1 text-sky-700">
          <Droplets className="h-3 w-3" />
          {Math.round(weather.precipitationProbability)}%
        </span>
        <span className="flex items-center gap-1 text-slate-600">
          <Wind className="h-3 w-3" />
          {Math.round(weather.windMaxKmh)} km/h
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {showIsland && (
          <SuitabilityChip
            kind="island"
            suitability={assessment.island}
            highlight={isBestIsland}
          />
        )}
        {showWaterfall && (
          <SuitabilityChip
            kind="waterfall"
            suitability={assessment.waterfall}
            highlight={isBestWaterfall}
          />
        )}
      </div>

      {isBestIsland && (
        <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white uppercase">
          <Sparkles className="h-3 w-3" />
          Best island day
        </p>
      )}
      {isBestWaterfall && (
        <p className="mt-2 inline-flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white uppercase">
          <Sparkles className="h-3 w-3" />
          Best falls day
        </p>
      )}

      {weather.source === "climatology" && (
        <p className="mt-2 text-[10px] font-semibold text-muted-foreground">
          Seasonal estimate · forecast not available yet
        </p>
      )}

      {!compact && (
        <p className="mt-2 border-t border-border/60 pt-2 text-[11px] leading-snug text-muted-foreground">
          {assessment.summary}
        </p>
      )}
    </article>
  );
}

function SuitabilityChip({
  kind,
  suitability,
  highlight,
}: {
  kind: OutdoorKind;
  suitability: OutdoorSuitability;
  highlight: boolean;
}) {
  const Icon = KIND_ICONS[kind];
  return (
    <span
      title={suitability.note}
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ring-1",
        LEVEL_STYLES[suitability.level],
        highlight && "ring-2",
      )}
    >
      <Icon className="h-2.5 w-2.5" />
      {KIND_LABELS[kind]}: {suitability.level}
    </span>
  );
}

export function WeatherOutlook({
  startDate,
  durationDays,
  itinerary,
  weatherDays,
  status,
  moves,
  notice,
  canUndo,
  onOptimize,
  onUndo,
  onRefresh,
  onOpenItinerary,
  variant = "full",
}: WeatherOutlookProps) {
  const dates = getTripDayDates(startDate, durationDays);
  const isLoading = status === "idle" || status === "loading";
  const forecastCount = weatherDays.filter(
    (weather) => weather.source === "forecast",
  ).length;
  const conflicts = detectWeatherConflicts(itinerary, weatherDays);
  const hasIslandStops = itinerary.some(
    (item) => getOutdoorProfile(item.destinationId)?.kind === "island",
  );
  const hasWaterfallStops = itinerary.some(
    (item) => getOutdoorProfile(item.destinationId)?.kind === "waterfall",
  );
  const bestIslandDay = hasIslandStops ? bestDayBy(weatherDays, "island") : null;
  const bestWaterfallDay = hasWaterfallStops
    ? bestDayBy(weatherDays, "waterfall")
    : null;
  const hasOutdoorStops = hasIslandStops || hasWaterfallStops;

  if (dates.length === 0) {
    if (variant === "strip") return null;
    return (
      <div className="rounded-2xl border border-dashed border-sky-300 bg-sky-50/60 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 shadow-2xs">
              <CalendarDays className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-crabby-black">
                Add trip dates to unlock weather-smart island days
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Crabby can move Sta. Cruz, Once Islas, and Merloquet Falls to
                the clearest days and warn you about boat + waterfall clashes.
              </p>
            </div>
          </div>
          <Link
            href="/plan"
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-crabby-red px-3 text-xs font-bold text-white hover:bg-crabby-red/90"
          >
            Set dates
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const dayCards = dates.map((date, index) => (
    <DayWeatherCard
      key={date.day}
      dayNumber={date.day}
      date={date}
      weather={weatherDays[index]}
      showIsland={hasIslandStops}
      showWaterfall={hasWaterfallStops}
      bestIslandDay={bestIslandDay}
      bestWaterfallDay={bestWaterfallDay}
      compact={variant === "strip"}
      loading={isLoading}
      index={index}
    />
  ));

  if (variant === "strip") {
    return (
      <section
        aria-label="Trip weather outlook"
        className="rounded-3xl border border-sky-200/70 bg-gradient-to-br from-sky-50/80 via-white to-crabby-cream/40 p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-sky-700 shadow-2xs">
              <CloudSun className="h-5 w-5 animate-weather-cloud" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-sky-600 text-white">
                  Weather-smart trip
                </Badge>
                <span className="text-[11px] font-semibold text-muted-foreground">
                  {forecastCount > 0
                    ? `${forecastCount}-day live forecast`
                    : "Seasonal estimates"}
                </span>
              </div>
              <p className="mt-1 text-sm font-extrabold text-crabby-black">
                Crabby&apos;s day-by-day weather window
              </p>
            </div>
          </div>
          {onOpenItinerary && (
            <button
              type="button"
              onClick={onOpenItinerary}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-bold text-sky-900 transition-colors hover:border-sky-400 hover:text-sky-700 sm:self-auto"
            >
              See weather plan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {dayCards}
        </div>

        {conflicts.length > 0 && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
            <span>
              <strong>{conflicts.length} weather risk</strong>
              {conflicts.length === 1 ? "" : "s"} found. Open the itinerary tab
              for Crabby&apos;s fixes.
            </span>
          </div>
        )}

        {moves.length > 0 && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
            <span className="flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Crabby moved {moves.length} outdoor stop
              {moves.length === 1 ? "" : "s"} to better-weather days.
            </span>
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="font-bold underline underline-offset-2 disabled:opacity-50"
            >
              Undo
            </button>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Weather-aware island planner"
      className="rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-50/70 via-white to-crabby-green/5 p-4 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-sky-200 bg-white text-sky-700 shadow-2xs">
            <CloudSun className="h-6 w-6 animate-weather-cloud" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-sky-600 text-white">
                Weather-aware island planner
              </Badge>
              <Badge variant="outline" className="bg-white text-crabby-black">
                <CalendarDays className="mr-1 h-3 w-3 text-crabby-red" />
                {dates[0]?.fullLabel}
                {dates.length > 1 ? ` – ${dates[dates.length - 1].monthDay}` : ""}
              </Badge>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-crabby-black sm:text-xl">
              Put the islands and waterfalls on the clearest days
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              {forecastCount > 0
                ? `Live Open-Meteo forecast for ${forecastCount} of ${dates.length} trip day${dates.length === 1 ? "" : "s"}.`
                : "This trip is beyond the 16-day forecast window, so Crabby is showing seasonal estimates."}{" "}
              Boat dispatch and barangay access still need an on-the-day
              confirmation.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRefresh}
            className="h-9 bg-white font-semibold"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5 text-sky-700" />
            Refresh
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onOptimize}
            disabled={isLoading || !hasOutdoorStops}
            className="h-9 bg-sky-700 font-bold text-white hover:bg-sky-800 disabled:opacity-50"
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            Auto-arrange island days
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "mt-4 grid gap-2.5",
          dates.length <= 2
            ? "sm:grid-cols-2"
            : "sm:grid-cols-2 lg:grid-cols-4",
        )}
      >
        {isLoading && weatherDays.length === 0
          ? dates.map((date, index) => (
              <div
                key={date.day}
                style={{ animationDelay: `${index * 70}ms` }}
                className="animate-pulse rounded-2xl border border-border bg-white p-3.5"
              >
                <div className="h-3 w-14 rounded bg-muted" />
                <div className="mt-2 h-4 w-24 rounded bg-muted" />
                <div className="mt-3 h-8 w-full rounded bg-muted/70" />
              </div>
            ))
          : dayCards}
      </div>

      {notice && (
        <p className="mt-3 rounded-xl bg-sky-100/70 px-3 py-2 text-xs font-semibold text-sky-950">
          {notice}
        </p>
      )}

      {moves.length > 0 && (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-3.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-emerald-950">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              Crabby&apos;s weather-smart changes
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onUndo}
              disabled={!canUndo}
              className="h-8 self-start border-emerald-300 bg-white text-xs font-bold text-emerald-900 sm:self-auto"
            >
              <Undo2 className="mr-1 h-3.5 w-3.5" />
              Undo changes
            </Button>
          </div>
          <ul className="mt-2 space-y-1.5">
            {moves.map((move) => (
              <li
                key={`${move.destinationId}-${move.fromDay}-${move.toDay}`}
                className="text-xs text-emerald-950"
              >
                <span className="font-bold">{move.destinationName}</span>{" "}
                <span className="font-mono font-bold">
                  Day {move.fromDay} → Day {move.toDay}
                </span>
                <span className="text-emerald-800"> — {move.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {conflicts.length > 0 && (
        <div className="mt-3 rounded-2xl border border-red-200 bg-red-50/70 p-3.5">
          <p className="flex items-center gap-1.5 text-sm font-extrabold text-red-950">
            <AlertTriangle className="h-4 w-4 text-red-700" />
            Weather &amp; route conflicts ({conflicts.length})
          </p>
          <ul className="mt-2 space-y-1.5">
            {conflicts.map((conflict) => (
              <li key={`${conflict.day}-${conflict.kind}-${conflict.title}`}>
                <p className="text-xs font-bold text-red-950">
                  {conflict.title}
                </p>
                <p className="text-[11px] leading-snug text-red-900">
                  {conflict.message}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {bestIslandDay && !isLoading && (
        <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-sky-900">
          <Waves className="h-3.5 w-3.5" />
          Best island window: Day {bestIslandDay}
          {bestWaterfallDay
            ? ` · Best waterfall window: Day ${bestWaterfallDay}`
            : ""}
        </p>
      )}

      <p className="mt-2 text-[11px] text-muted-foreground">
        Forecast powered by Open-Meteo for Zamboanga City. Weather changes
        quickly — always confirm boat dispatch, barangay access, and
        registration before leaving.
      </p>
    </section>
  );
}
