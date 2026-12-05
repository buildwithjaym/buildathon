"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bus,
  ChevronRight,
  CloudSun,
  MapPin,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Route,
  Sparkles,
} from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { WeatherIcon } from "@/components/weather/weather-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getTripDayDates } from "@/lib/trip-dates";
import {
  getWeatherStopAlert,
  weatherForDay,
  type DayWeather,
} from "@/lib/weather";
import { cn, formatPHP } from "@/lib/utils";
import type { ItineraryItem } from "@/types/recommendation";

interface AnimatedStopJourneyProps {
  items: ItineraryItem[];
  travelers: number;
  durationDays: number;
  startDate?: string;
  weatherDays?: DayWeather[];
  weatherRevision?: number;
  onViewMap: (destinationId: string) => void;
  onOpenTimeline?: () => void;
  autoPlayOnMount?: boolean;
}

const SLOT_PILL: Record<ItineraryItem["slot"], string> = {
  Morning: "bg-amber-100 text-amber-900 border-amber-200",
  Lunch: "bg-crabby-cream text-crabby-black border-amber-300",
  Afternoon: "bg-emerald-100 text-emerald-900 border-emerald-200",
  Evening: "bg-slate-900 text-white border-slate-800",
};

export function AnimatedStopJourney({
  items,
  travelers,
  durationDays,
  startDate,
  weatherDays,
  weatherRevision = 0,
  onViewMap,
  onOpenTimeline,
  autoPlayOnMount = true,
}: AnimatedStopJourneyProps) {
  const [selectedDay, setSelectedDay] = useState<number | "all">("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTourPlaying, setIsTourPlaying] = useState(autoPlayOnMount);
  const [revealCycle, setRevealCycle] = useState(0);

  const visibleStops = useMemo(() => {
    if (selectedDay === "all") return items;
    return items.filter((item) => item.day === selectedDay);
  }, [items, selectedDay]);

  const safeActiveIndex =
    visibleStops.length === 0
      ? 0
      : Math.min(activeIndex, visibleStops.length - 1);
  const activeStop = visibleStops[safeActiveIndex] ?? null;
  const nextStop =
    safeActiveIndex + 1 < visibleStops.length
      ? visibleStops[safeActiveIndex + 1]
      : null;

  const tripDates = useMemo(
    () => getTripDayDates(startDate, durationDays),
    [startDate, durationDays],
  );
  const hasWeather = Boolean(weatherDays && weatherDays.length > 0);
  const activeWeather = activeStop
    ? weatherForDay(weatherDays, activeStop.day)
    : undefined;
  const activeDate = activeStop ? tripDates[activeStop.day - 1] : undefined;
  const activeWeatherAlert = activeStop
    ? getWeatherStopAlert(activeStop, activeWeather)
    : null;

  useEffect(() => {
    if (!isTourPlaying || visibleStops.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % visibleStops.length);
    }, 2200);

    return () => window.clearInterval(interval);
  }, [isTourPlaying, visibleStops.length]);

  if (items.length === 0) return null;

  const progressPercent =
    visibleStops.length <= 1
      ? 100
      : Math.round(((safeActiveIndex + 1) / visibleStops.length) * 100);

  const handleReplay = () => {
    setRevealCycle((c) => c + 1);
    setActiveIndex(0);
    setIsTourPlaying(true);
  };

  const days = Array.from({ length: Math.max(1, durationDays) }, (_, i) => i + 1);

  return (
    <section
      aria-label="Animated Zamboanga Stop-by-Stop Journey"
      className="relative overflow-hidden rounded-3xl border border-crabby-red/20 bg-gradient-to-br from-crabby-cream/70 via-white to-crabby-green/10 p-5 shadow-md sm:p-7"
    >
      {/* Subtle decorative sparkles */}
      <Sparkles
        aria-hidden="true"
        className="animate-sparkle-twinkle pointer-events-none absolute top-4 right-5 h-5 w-5 text-crabby-red/40"
      />
      <Sparkles
        aria-hidden="true"
        className="animate-sparkle-twinkle pointer-events-none absolute right-14 bottom-5 h-4 w-4 text-crabby-green/45"
        style={{ animationDelay: "900ms" }}
      />

      {/* Header + Tour Controls */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-crabby-red/20 bg-white shadow-xs">
            <CrabbyMascot
              size="sm"
              className={isTourPlaying ? "animate-crabby-celebrate" : undefined}
            />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-crabby-red text-white shadow-2xs">
                <Route className="mr-1 h-3 w-3" />
                Animated Stop-by-Stop Route
              </Badge>
              <Badge variant="outline" className="bg-white/90 text-crabby-black">
                {visibleStops.length} Stop{visibleStops.length === 1 ? "" : "s"}
              </Badge>
              {hasWeather && (
                <Badge className="bg-sky-100 text-sky-900">
                  <CloudSun className="mr-1 h-3 w-3" />
                  Weather-smart
                </Badge>
              )}
            </div>
            <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-crabby-black sm:text-2xl">
              Your Zamboanga Route: Stop 1 → Stop {visibleStops.length}
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Watch your itinerary animate in sequence or click any stop below to
              preview transit &amp; costs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {days.length > 1 && (
            <div className="flex items-center gap-1 rounded-xl border border-border bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedDay("all");
                  setActiveIndex(0);
                }}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-bold transition-colors",
                  selectedDay === "all"
                    ? "bg-crabby-black text-white"
                    : "text-muted-foreground hover:text-crabby-black",
                )}
              >
                All
              </button>
              {days.map((d) => {
                const dayWeather = weatherForDay(weatherDays, d);
                const dayDate = tripDates[d - 1];
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setSelectedDay(d);
                      setActiveIndex(0);
                    }}
                    className={cn(
                      "flex min-w-[3.4rem] flex-col items-center rounded-lg px-2 py-1 text-[11px] font-bold leading-tight transition-all duration-200",
                      selectedDay === d
                        ? "bg-crabby-red text-white shadow-xs"
                        : "text-muted-foreground hover:bg-muted hover:text-crabby-black",
                    )}
                  >
                    <span className="flex items-center gap-1">
                      Day {d}
                      {dayWeather && (
                        <WeatherIcon
                          kind={dayWeather.kind}
                          className="h-3 w-3"
                          animated={selectedDay === d}
                        />
                      )}
                    </span>
                    {dayDate && (
                      <span className="mt-0.5 text-[9px] font-semibold opacity-75">
                        {dayDate.weekdayShort}
                        {dayWeather
                          ? ` · ${Math.round(dayWeather.tempMaxC)}°`
                          : ""}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <Button
            type="button"
            size="sm"
            onClick={() => setIsTourPlaying((prev) => !prev)}
            className={cn(
              "h-9 font-bold shadow-xs",
              isTourPlaying
                ? "bg-crabby-black text-white hover:bg-crabby-black/90"
                : "bg-crabby-red text-white hover:bg-crabby-red/90",
            )}
          >
            {isTourPlaying ? (
              <>
                <Pause className="mr-1.5 h-3.5 w-3.5" />
                Pause Tour
              </>
            ) : (
              <>
                <Play className="mr-1.5 h-3.5 w-3.5" />
                Play Tour
              </>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReplay}
            className="h-9 bg-white font-semibold"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5 text-crabby-red" />
            Replay Reveal
          </Button>
        </div>
      </div>

      {/* Tour Progress Bar */}
      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-muted-foreground">
          <span>
            Tour Progress: Stop {safeActiveIndex + 1} of {visibleStops.length}
          </span>
          <span className="font-mono text-crabby-red">{progressPercent}%</span>
        </div>
        <Progress value={progressPercent} className="h-2 bg-white/80" />
      </div>

      {/* Staggered Stop 1 -> Stop 2 -> Stop 3 Horizontal Stepper Cards */}
      <div
        key={revealCycle}
        className="mt-5 flex flex-col gap-3 md:flex-row md:items-stretch md:gap-2 md:overflow-x-auto md:pb-2"
      >
        {visibleStops.map((stop, idx) => {
          const isActive = idx === safeActiveIndex;
          const isCompleted = idx < safeActiveIndex;
          const stopNumber = idx + 1;
          const stopWeather = weatherForDay(weatherDays, stop.day);
          const stopDate = tripDates[stop.day - 1];
          const stopAlert = getWeatherStopAlert(stop, stopWeather);

          return (
            <div
              key={`${stop.id}-${stop.day}-${selectedDay}-${revealCycle}-${weatherRevision}`}
              style={{ animationDelay: `${idx * 150}ms` }}
              className="animate-stop-reveal flex flex-col md:flex-row md:items-center"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setIsTourPlaying(false);
                }}
                className={cn(
                  "group relative flex w-full flex-col justify-between rounded-2xl border p-3.5 text-left transition-all duration-300 md:w-56 md:shrink-0",
                  isActive
                    ? "border-crabby-red bg-white shadow-lg ring-2 ring-crabby-red/20 -translate-y-0.5"
                    : isCompleted
                      ? "border-crabby-green/50 bg-white/95 shadow-xs hover:border-crabby-red/50"
                      : "border-border bg-white/85 shadow-2xs hover:border-crabby-red/40 hover:bg-white",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide uppercase transition-colors",
                      isActive
                        ? "animate-stop-active bg-crabby-red text-white"
                        : isCompleted
                          ? "bg-crabby-green text-white"
                          : "bg-crabby-black text-white",
                    )}
                  >
                    Stop {stopNumber}
                  </span>

                  <div className="flex items-center gap-1">
                    {stopWeather && (
                      <WeatherIcon
                        kind={stopWeather.kind}
                        className="h-3.5 w-3.5 text-sky-600"
                        animated={isActive}
                      />
                    )}
                    <Badge
                      variant="outline"
                      className={cn("text-[10px] font-bold", SLOT_PILL[stop.slot])}
                    >
                      D{stop.day} • {stop.slot}
                    </Badge>
                  </div>
                </div>

                <div className="mt-2.5">
                  <p className="line-clamp-1 text-sm font-extrabold text-crabby-black group-hover:text-crabby-red">
                    {stop.title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0 text-crabby-red" />
                    {stop.location}
                  </p>
                  {stopDate && (
                    <p className="mt-0.5 truncate text-[10px] font-semibold text-sky-700">
                      {stopDate.fullLabel}
                      {stopWeather ? ` · ${stopWeather.label}` : ""}
                      {stopAlert ? " · check weather" : ""}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {stop.category}
                  </span>
                  <span className="font-mono text-xs font-extrabold text-crabby-red">
                    {stop.estimatedGroupCost === 0
                      ? "Free"
                      : formatPHP(stop.estimatedGroupCost)}
                  </span>
                </div>
              </button>

              {/* Animated Connector to Next Stop */}
              {idx < visibleStops.length - 1 && (
                <>
                  {/* Desktop horizontal animated dashed connector */}
                  <div
                    aria-hidden="true"
                    className="hidden items-center px-1 md:flex"
                  >
                    <div
                      className={cn(
                        "h-[3px] w-7 rounded-full transition-opacity",
                        idx <= safeActiveIndex
                          ? "animate-route-flow-x opacity-100"
                          : "bg-border opacity-70",
                      )}
                    />
                    <ChevronRight
                      className={cn(
                        "-ml-1 h-4 w-4 shrink-0 transition-colors",
                        idx <= safeActiveIndex
                          ? "text-crabby-red"
                          : "text-muted-foreground/60",
                      )}
                    />
                  </div>

                  {/* Mobile vertical animated dashed connector */}
                  <div
                    aria-hidden="true"
                    className="flex items-center justify-center py-0.5 md:hidden"
                  >
                    <div
                      className={cn(
                        "h-4 w-[3px] rounded-full",
                        idx <= safeActiveIndex
                          ? "animate-route-flow-y opacity-100"
                          : "bg-border opacity-70",
                      )}
                    />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Active Stop Live Spotlight */}
      {activeStop && (
        <div
          key={activeStop.id}
          className="mt-4 rounded-2xl border border-border bg-white p-4 shadow-xs animate-in fade-in-0 slide-in-from-bottom-1 duration-300"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-crabby-red/10 px-2 py-0.5 text-[11px] font-extrabold text-crabby-red uppercase">
                  Now Highlighting: Stop {safeActiveIndex + 1}
                </span>
                <span className="text-xs font-semibold text-muted-foreground">
                  Day {activeStop.day} • {activeStop.slot}
                </span>
                {activeWeather && activeDate && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-900 ring-1 ring-sky-200">
                    <WeatherIcon
                      kind={activeWeather.kind}
                      className="h-3 w-3"
                      animated
                    />
                    {activeDate.fullLabel} · {activeWeather.label} ·{" "}
                    {Math.round(activeWeather.tempMaxC)}°
                  </span>
                )}
              </div>
              <h3 className="text-base font-extrabold text-crabby-black sm:text-lg">
                {activeStop.title}
              </h3>
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Bus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crabby-green" />
                <span>{activeStop.transportationNotes}</span>
              </p>

              {activeWeatherAlert && (
                <div
                  className={cn(
                    "flex items-start gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold",
                    activeWeatherAlert.tone === "danger"
                      ? "bg-red-50 text-red-900"
                      : "bg-amber-50 text-amber-900",
                  )}
                >
                  <AlertTriangle
                    className={cn(
                      "mt-0.5 h-3 w-3 shrink-0",
                      activeWeatherAlert.tone === "danger"
                        ? "text-red-700"
                        : "text-amber-700",
                    )}
                  />
                  <span>{activeWeatherAlert.message}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              <div className="mr-2 text-left sm:text-right">
                <p className="font-mono text-base font-extrabold text-crabby-red">
                  {activeStop.estimatedGroupCost === 0
                    ? "Free Entry"
                    : formatPHP(activeStop.estimatedGroupCost)}
                </p>
                {activeStop.estimatedGroupCost > 0 && travelers > 1 && (
                  <p className="font-mono text-[11px] text-muted-foreground">
                    ~{formatPHP(activeStop.estimatedPerPersonCost)} / person
                  </p>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onViewMap(activeStop.destinationId)}
                className="h-9 font-semibold"
              >
                <Navigation className="mr-1.5 h-3.5 w-3.5 text-crabby-green" />
                Map Pin
              </Button>
              {onOpenTimeline && (
                <Button
                  type="button"
                  size="sm"
                  onClick={onOpenTimeline}
                  className="h-9 bg-crabby-cream font-bold text-crabby-black hover:bg-crabby-cream/80"
                >
                  Full Timeline
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5 text-crabby-red" />
                </Button>
              )}
            </div>
          </div>

          {nextStop && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-crabby-cream/45 px-3 py-2 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-crabby-black">
                <ArrowRight className="h-3.5 w-3.5 text-crabby-red" />
                Next up: <strong>Stop {safeActiveIndex + 2}</strong> —{" "}
                {nextStop.title} ({nextStop.slot})
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(safeActiveIndex + 1);
                  setIsTourPlaying(false);
                }}
                className="font-bold text-crabby-red hover:underline"
              >
                Jump to Stop {safeActiveIndex + 2}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
