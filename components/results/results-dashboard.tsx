"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  CalendarDays,
  Compass,
  MapPin,
  PiggyBank,
  Route,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Users,
  Utensils,
  Wallet,
} from "lucide-react";
import { CrabbyAssistant } from "@/components/brand/crabby-assistant";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { AnimatedCrabbySvg } from "@/components/brand/crabby-preloader";
import { BudgetSummaryView } from "@/components/budget/budget-summary";
import { AnimatedStopJourney } from "@/components/itinerary/animated-stop-journey";
import { ItineraryTimeline } from "@/components/itinerary/itinerary-timeline";
import { RecommendationCard } from "@/components/results/recommendation-card";
import { TransportCalculatorPanel } from "@/components/results/transport-calculator-panel";
import { PrintableItinerary } from "@/components/share/printable-itinerary";
import { ShareTripDialog } from "@/components/share/share-trip-dialog";
import { WeatherOutlook } from "@/components/weather/weather-outlook";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { calculateBudgetSummary } from "@/lib/budget-calculator";
import type { ChatStopSuggestion } from "@/lib/crabby-chat";
import {
  createItineraryItemByDestinationId,
  generateItinerary,
} from "@/lib/itinerary-generator";
import { generateRecommendations } from "@/lib/recommendation-engine";
import {
  buildShareUrl,
  decodeSharedTrip,
  encodeTripForShare,
} from "@/lib/share-trip";
import {
  hasWeatherOptimized,
  hashPreferences,
  loadItinerary,
  loadTripPreferences,
  markWeatherOptimized,
  saveItinerary,
  saveTripPreferences,
} from "@/lib/storage";
import {
  formatTripDateRange,
  getSuggestedStartDate,
  getTripDayDates,
} from "@/lib/trip-dates";
import {
  fetchTripWeather,
  getSeasonalForecast,
  type DayWeather,
} from "@/lib/weather";
import {
  optimizeItineraryForWeather,
  type WeatherMove,
} from "@/lib/weather-planner";
import { formatPHP, getBudgetTotals, getDefaultPresetPreferences } from "@/lib/utils";
import type { ItineraryItem, RecommendationItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

const TourismMap = dynamic(
  () => import("@/components/map/tourism-map").then((m) => m.TourismMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[480px] items-center justify-center rounded-2xl border border-border bg-white text-sm text-muted-foreground">
        Loading interactive Zamboanga map...
      </div>
    ),
  },
);

interface ResultsDashboardProps {
  sharedPayload?: string;
}

export function ResultsDashboard({ sharedPayload }: ResultsDashboardProps) {
  const [hydrated, setHydrated] = useState(false);
  const [prefs, setPrefs] = useState<TripPreferences | null>(null);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [mapHighlightId, setMapHighlightId] = useState<string | null>(null);
  const [sharedTripLoaded, setSharedTripLoaded] = useState(false);
  const [shareLinkInvalid, setShareLinkInvalid] = useState(false);
  const [weatherDays, setWeatherDays] = useState<DayWeather[]>([]);
  const [weatherStatus, setWeatherStatus] = useState<
    "idle" | "loading" | "ready"
  >("idle");
  const [weatherMoves, setWeatherMoves] = useState<WeatherMove[]>([]);
  const [weatherUndo, setWeatherUndo] = useState<ItineraryItem[] | null>(null);
  const [weatherNotice, setWeatherNotice] = useState<string | null>(null);
  const [weatherRevision, setWeatherRevision] = useState(0);
  const [weatherRefreshToken, setWeatherRefreshToken] = useState(0);
  const weatherAutoAppliedRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (sharedPayload) {
        const shared = decodeSharedTrip(sharedPayload);
        if (shared) {
          setPrefs(shared.prefs);
          setItinerary(shared.itinerary);
          saveTripPreferences(shared.prefs);
          saveItinerary(shared.itinerary, hashPreferences(shared.prefs));
          setSharedTripLoaded(true);
          // Consume the link so later edits are not overwritten on refresh.
          window.history.replaceState(null, "", "/results");
          setHydrated(true);
          return;
        }
        setShareLinkInvalid(true);
        window.history.replaceState(null, "", "/results");
      }

      const savedPrefs = loadTripPreferences();
      if (!savedPrefs) {
        setHydrated(true);
        return;
      }

      setPrefs(savedPrefs);
      const savedItin = loadItinerary();
      const currentHash = hashPreferences(savedPrefs);

      if (savedItin && savedItin.prefHash === currentHash) {
        setItinerary(savedItin.items);
      } else {
        const recResult = generateRecommendations(savedPrefs);
        const generated = generateItinerary(
          savedPrefs,
          recResult.recommendations,
        );
        setItinerary(generated);
        saveItinerary(generated, currentHash);
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [sharedPayload]);

  const recResult = useMemo(() => {
    if (!prefs) return null;
    return generateRecommendations(prefs);
  }, [prefs]);

  const budgetSummary = useMemo(() => {
    if (!prefs) return null;
    return calculateBudgetSummary(prefs, itinerary);
  }, [prefs, itinerary]);

  const sharePayload = useMemo(() => {
    if (!prefs) return "";
    return encodeTripForShare(prefs, itinerary);
  }, [prefs, itinerary]);

  const printShareUrl =
    sharePayload && typeof window !== "undefined"
      ? buildShareUrl(sharePayload)
      : "";

  const tripDayDates = useMemo(
    () => getTripDayDates(prefs?.startDate, prefs?.durationDays ?? 1),
    [prefs?.startDate, prefs?.durationDays],
  );

  const updateItineraryAndPersist = useCallback(
    (nextItems: ItineraryItem[]) => {
      setItinerary(nextItems);
      if (prefs) {
        saveItinerary(nextItems, hashPreferences(prefs));
      }
    },
    [prefs],
  );

  useEffect(() => {
    const startDate = prefs?.startDate;
    const durationDays = prefs?.durationDays ?? 1;
    const controller = new AbortController();
    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (cancelled) return;

      if (!startDate) {
        setWeatherDays([]);
        setWeatherStatus("idle");
        setWeatherMoves([]);
        setWeatherUndo(null);
        setWeatherNotice(null);
        return;
      }

      const dates = getTripDayDates(startDate, durationDays).map(
        (date) => date.dateISO,
      );
      if (dates.length === 0) {
        setWeatherDays([]);
        setWeatherStatus("idle");
        return;
      }

      setWeatherStatus("loading");
      setWeatherNotice(null);

      fetchTripWeather(dates, {
        signal: controller.signal,
        forceRefresh: weatherRefreshToken > 0,
      })
        .then((days) => {
          if (cancelled) return;
          setWeatherDays(days);
          setWeatherStatus("ready");
        })
        .catch((error: unknown) => {
          if (
            cancelled ||
            (error instanceof Error && error.name === "AbortError")
          ) {
            return;
          }
          setWeatherDays(dates.map((date) => getSeasonalForecast(date)));
          setWeatherStatus("ready");
        });
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    prefs?.startDate,
    prefs?.durationDays,
    weatherRefreshToken,
  ]);

  useEffect(() => {
    if (!prefs?.startDate || sharedTripLoaded) return;
    if (weatherStatus !== "ready" || weatherDays.length === 0) return;
    if (!weatherDays.every((day) => day.source === "forecast")) return;
    if (itinerary.length === 0) return;
    if (hasWeatherOptimized(prefs.startDate)) return;

    if (weatherAutoAppliedRef.current === prefs.startDate) return;
    weatherAutoAppliedRef.current = prefs.startDate;
    markWeatherOptimized(prefs.startDate);

    const result = optimizeItineraryForWeather(
      itinerary,
      weatherDays,
      prefs.durationDays,
    );
    if (result.moves.length === 0) return;

    const applyTimer = window.setTimeout(() => {
      setWeatherUndo(itinerary);
      setWeatherMoves(result.moves);
      setWeatherNotice(
        `Crabby moved ${result.moves.length} outdoor stop${
          result.moves.length === 1 ? "" : "s"
        } to better-weather days.`,
      );
      setWeatherRevision((value) => value + 1);
      updateItineraryAndPersist(result.items);
    }, 0);

    return () => window.clearTimeout(applyTimer);
  }, [
    prefs,
    sharedTripLoaded,
    weatherStatus,
    weatherDays,
    itinerary,
    updateItineraryAndPersist,
  ]);

  const handleAddRecommendation = (item: RecommendationItem) => {
    if (!prefs || !recResult) return;
    const defaultSlot =
      item.serviceType === "Restaurants and Food" ? "Lunch" : "Afternoon";
    const created = createItineraryItemByDestinationId(
      item.id,
      1,
      defaultSlot,
      prefs,
      recResult.recommendations,
    );
    if (!created) return;
    updateItineraryAndPersist([...itinerary, created]);
  };

  const handleAddChatStop = (stop: ChatStopSuggestion) => {
    if (!prefs || !recResult) return;
    const created = createItineraryItemByDestinationId(
      stop.destinationId,
      1,
      stop.slot,
      prefs,
      recResult.recommendations,
    );
    if (!created) return;
    updateItineraryAndPersist([...itinerary, created]);
  };

  const handleRemoveByDestination = (destinationId: string) => {
    updateItineraryAndPersist(
      itinerary.filter((i) => i.destinationId !== destinationId),
    );
  };

  const handleResetItinerary = () => {
    if (!prefs || !recResult) return;
    const generated = generateItinerary(prefs, recResult.recommendations);
    setWeatherMoves([]);
    setWeatherUndo(null);
    setWeatherNotice(null);
    setWeatherRevision((value) => value + 1);
    updateItineraryAndPersist(generated);
  };

  const handleRefreshWeather = () => {
    setWeatherRefreshToken((value) => value + 1);
  };

  const handleOptimizeWeather = () => {
    if (!prefs || weatherDays.length === 0 || itinerary.length === 0) return;

    const result = optimizeItineraryForWeather(
      itinerary,
      weatherDays,
      prefs.durationDays,
    );
    markWeatherOptimized(prefs.startDate);

    if (result.moves.length === 0) {
      setWeatherMoves([]);
      setWeatherNotice(
        "Your island and waterfall stops are already on the best-weather days.",
      );
      return;
    }

    setWeatherUndo(itinerary);
    setWeatherMoves(result.moves);
    setWeatherNotice(
      `Crabby moved ${result.moves.length} outdoor stop${
        result.moves.length === 1 ? "" : "s"
      } to better-weather days.`,
    );
    setWeatherRevision((value) => value + 1);
    updateItineraryAndPersist(result.items);
  };

  const handleUndoWeather = () => {
    if (!weatherUndo) return;
    updateItineraryAndPersist(weatherUndo);
    setWeatherUndo(null);
    setWeatherMoves([]);
    setWeatherNotice("Weather-smart changes undone.");
    setWeatherRevision((value) => value + 1);
  };

  const handleViewOnMap = (destinationId: string) => {
    setMapHighlightId(destinationId);
    setActiveTab("map");
  };

  const handleQuickDemoLoad = (preset: "solo" | "barkada") => {
    const demoPrefs = {
      ...getDefaultPresetPreferences(preset),
      startDate: getSuggestedStartDate(),
    };
    const recs = generateRecommendations(demoPrefs);
    const generated = generateItinerary(demoPrefs, recs.recommendations);
    saveTripPreferences(demoPrefs);
    saveItinerary(generated, hashPreferences(demoPrefs));
    weatherAutoAppliedRef.current = null;
    setWeatherMoves([]);
    setWeatherUndo(null);
    setWeatherNotice(null);
    setWeatherRevision((value) => value + 1);
    setPrefs(demoPrefs);
    setItinerary(generated);
  };

  if (!hydrated) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-16 text-center">
        <AnimatedCrabbySvg className="h-32 w-40" />
        <p className="mt-2 text-sm font-semibold text-muted-foreground">
          Loading your saved Zamboanga trip...
        </p>
      </div>
    );
  }

  if (!prefs || !recResult || !budgetSummary) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="flex flex-col items-center rounded-3xl border border-border bg-white p-8 shadow-sm">
          <CrabbyMascot size="lg" animate />
          <h1 className="mt-5 text-2xl font-extrabold text-crabby-black">
            No Zamboanga trip generated yet!
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Customize your trip preferences in the planner or load one of our
            instant demo trips below.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/plan"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-crabby-red px-5 text-sm font-bold text-white shadow-sm hover:bg-crabby-red/90"
            >
              <Sparkles className="h-4 w-4" />
              Open Trip Planner
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleQuickDemoLoad("solo")}
              className="h-11 font-semibold"
            >
              Load Solo Explorer (₱1,000)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleQuickDemoLoad("barkada")}
              className="h-11 font-semibold"
            >
              Load Barkada Adventure (₱4,000)
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { totalGroupBudget, perPersonBudget } = getBudgetTotals(prefs);
  const itineraryDestIds = new Set(itinerary.map((i) => i.destinationId));

  const showAttractionsTab =
    prefs.services.includes("Tourist Attractions") ||
    prefs.services.includes("Activities and Experiences") ||
    prefs.services.includes("Hotels and Accommodation");
  const showFoodTab = prefs.services.includes("Restaurants and Food");
  const showTransportTab = prefs.services.includes("Transportation Guide");

  const attractionAndStayRecs = recResult.recommendations.filter(
    (r) => r.serviceType !== "Restaurants and Food",
  );
  const foodRecs = recResult.recommendations.filter(
    (r) => r.serviceType === "Restaurants and Food",
  );

  return (
    <>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 print:hidden">
      {/* Summary Header */}
      <section className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <CrabbyMascot size="md" className="shrink-0" />
            <div>
              <Badge className="bg-crabby-cream text-crabby-black">
                Personalized Zamboanga Plan
              </Badge>
              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-crabby-black sm:text-3xl">
                Your Zamboanga adventure is ready! Let&apos;s make every peso
                count.
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Showing {recResult.recommendations.length} matched
                recommendations across your selected services.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <ShareTripDialog
              prefs={prefs}
              itinerary={itinerary}
              sharePayload={sharePayload}
            />
            <Link
              href="/plan"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-crabby-black hover:bg-muted"
            >
              <SlidersHorizontal className="h-4 w-4 text-crabby-red" />
              Edit Preferences
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-5 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl bg-muted/35 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
              <MapPin className="h-3.5 w-3.5 text-crabby-red" />
              Destination
            </p>
            <p className="mt-1 text-sm font-extrabold text-crabby-black">
              {prefs.destination}
            </p>
          </div>
          <div className="rounded-xl bg-muted/35 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
              <Users className="h-3.5 w-3.5 text-crabby-green" />
              Travelers
            </p>
            <p className="mt-1 text-sm font-extrabold text-crabby-black">
              {prefs.travelers} ({prefs.travelerPreset})
            </p>
          </div>
          <div className="rounded-xl bg-muted/35 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
              <Calendar className="h-3.5 w-3.5 text-crabby-red" />
              Duration
            </p>
            <p className="mt-1 text-sm font-extrabold text-crabby-black">
              {prefs.durationDays} Day{prefs.durationDays > 1 ? "s" : ""}
            </p>
          </div>
          <div className="rounded-xl bg-sky-50/70 p-3 ring-1 ring-sky-100">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
              <CalendarDays className="h-3.5 w-3.5 text-sky-700" />
              Trip Dates
            </p>
            <p className="mt-1 text-xs font-extrabold text-crabby-black">
              {tripDayDates.length > 0
                ? formatTripDateRange(prefs.startDate, prefs.durationDays)
                : "Not set"}
            </p>
          </div>
          <div className="rounded-xl bg-muted/35 p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
              <Wallet className="h-3.5 w-3.5 text-crabby-green" />
              Available Budget
            </p>
            <p className="mt-1 font-mono text-sm font-extrabold text-crabby-red">
              {formatPHP(totalGroupBudget)}
              <span className="ml-1 text-[11px] font-medium text-muted-foreground">
                ({formatPHP(perPersonBudget)}/pax)
              </span>
            </p>
          </div>
          <div className="col-span-2 rounded-xl bg-crabby-cream/65 p-3 sm:col-span-1">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground uppercase">
              <Compass className="h-3.5 w-3.5 text-crabby-red" />
              Matches
            </p>
            <p className="mt-1 text-sm font-extrabold text-crabby-black">
              {recResult.recommendations.length} Recommended
            </p>
          </div>
        </div>
      </section>

      {sharedTripLoaded && (
        <div className="flex flex-col gap-3 rounded-2xl border border-crabby-green/40 bg-crabby-green/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Share2 className="mt-0.5 h-5 w-5 shrink-0 text-crabby-green" />
            <div>
              <p className="text-sm font-bold text-crabby-black">
                Shared trip loaded!
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                This plan came from a CRABBY share link and is now your active
                trip. You can customize it or start fresh.
              </p>
            </div>
          </div>
          <Link
            href="/plan"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-crabby-green/40 bg-white px-3 text-xs font-bold text-crabby-black hover:bg-muted"
          >
            Plan my own trip
          </Link>
        </div>
      )}

      {shareLinkInvalid && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">This share link could not be read</p>
            <p className="mt-0.5">
              It may be incomplete or from an older CRABBY version. Showing your
              saved trip instead.
            </p>
          </div>
        </div>
      )}

      {/* Low match or Exclusion Alert */}
      {(!recResult.hasSufficientMatches || recResult.excludedItems.length > 0) && (
        <div className="space-y-3">
          {!recResult.hasSufficientMatches && recResult.guidanceMessage && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Limited matches for current constraints</p>
                <p className="mt-0.5">{recResult.guidanceMessage}</p>
              </div>
            </div>
          )}

          {recResult.excludedItems.length > 0 && (
            <div className="rounded-2xl border border-border bg-white p-4 text-xs">
              <p className="font-bold text-crabby-black">
                Filtered Out by Crabby Safety & Budget Rules (
                {recResult.excludedItems.length})
              </p>
              <ul className="mt-1.5 space-y-1 text-muted-foreground">
                {recResult.excludedItems.map((ex) => (
                  <li key={ex.id}>
                    • <strong>{ex.name}:</strong> {ex.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Results Navigation Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-5">
        <div className="overflow-x-auto pb-1">
          <TabsList className="h-auto w-max min-w-full justify-start gap-1 rounded-xl bg-white p-1.5 border border-border">
            <TabsTrigger value="overview" className="px-3.5 py-2 text-xs sm:text-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="itinerary" className="px-3.5 py-2 text-xs sm:text-sm">
              <Calendar className="h-3.5 w-3.5" />
              Itinerary ({itinerary.length})
            </TabsTrigger>
            <TabsTrigger value="map" className="px-3.5 py-2 text-xs sm:text-sm">
              <MapPin className="h-3.5 w-3.5" />
              Map
            </TabsTrigger>
            {showAttractionsTab && (
              <TabsTrigger
                value="attractions"
                className="px-3.5 py-2 text-xs sm:text-sm"
              >
                <Compass className="h-3.5 w-3.5" />
                Attractions ({attractionAndStayRecs.length})
              </TabsTrigger>
            )}
            {showFoodTab && (
              <TabsTrigger value="food" className="px-3.5 py-2 text-xs sm:text-sm">
                <Utensils className="h-3.5 w-3.5" />
                Food ({foodRecs.length})
              </TabsTrigger>
            )}
            {showTransportTab && (
              <TabsTrigger
                value="transportation"
                className="px-3.5 py-2 text-xs sm:text-sm"
              >
                <Route className="h-3.5 w-3.5" />
                Transportation
              </TabsTrigger>
            )}
            <TabsTrigger value="budget" className="px-3.5 py-2 text-xs sm:text-sm">
              <PiggyBank className="h-3.5 w-3.5" />
              Budget
            </TabsTrigger>
          </TabsList>
        </div>

        {/* 1. OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-8">
          <AnimatedStopJourney
            items={itinerary}
            travelers={prefs.travelers}
            durationDays={prefs.durationDays}
            startDate={prefs.startDate}
            weatherDays={weatherDays}
            weatherRevision={weatherRevision}
            onViewMap={handleViewOnMap}
            onOpenTimeline={() => setActiveTab("itinerary")}
            autoPlayOnMount
          />

          <WeatherOutlook
            variant="strip"
            startDate={prefs.startDate}
            durationDays={prefs.durationDays}
            itinerary={itinerary}
            weatherDays={weatherDays}
            status={weatherStatus}
            moves={weatherMoves}
            notice={weatherNotice}
            canUndo={Boolean(weatherUndo)}
            onOptimize={handleOptimizeWeather}
            onUndo={handleUndoWeather}
            onRefresh={handleRefreshWeather}
            onOpenItinerary={() => setActiveTab("itinerary")}
          />

          <BudgetSummaryView summary={budgetSummary} />

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-crabby-black">
                Top Personalized Recommendations
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveTab("itinerary")}
              >
                Customize Itinerary
              </Button>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recResult.recommendations.slice(0, 6).map((item) => (
                <RecommendationCard
                  key={item.id}
                  item={item}
                  travelers={prefs.travelers}
                  inItinerary={itineraryDestIds.has(item.id)}
                  onAddToItinerary={handleAddRecommendation}
                  onRemoveFromItinerary={handleRemoveByDestination}
                  onViewOnMap={handleViewOnMap}
                />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* 2. ITINERARY TAB */}
        <TabsContent value="itinerary" className="space-y-5">
          <WeatherOutlook
            startDate={prefs.startDate}
            durationDays={prefs.durationDays}
            itinerary={itinerary}
            weatherDays={weatherDays}
            status={weatherStatus}
            moves={weatherMoves}
            notice={weatherNotice}
            canUndo={Boolean(weatherUndo)}
            onOptimize={handleOptimizeWeather}
            onUndo={handleUndoWeather}
            onRefresh={handleRefreshWeather}
          />
          <ItineraryTimeline
            prefs={prefs}
            items={itinerary}
            recommendations={recResult.recommendations}
            startDate={prefs.startDate}
            weatherDays={weatherDays}
            onUpdateItems={updateItineraryAndPersist}
            onReset={handleResetItinerary}
            onViewMap={handleViewOnMap}
          />
        </TabsContent>

        {/* 3. MAP TAB */}
        <TabsContent value="map">
          <TourismMap
            initialHighlightId={mapHighlightId}
            itineraryStops={itinerary}
            compactHeight
          />
        </TabsContent>

        {/* 4. ATTRACTIONS TAB */}
        {showAttractionsTab && (
          <TabsContent value="attractions">
            {attractionAndStayRecs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted-foreground">
                No attractions or stays fit your current budget cap. Try
                increasing your budget in the planner.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {attractionAndStayRecs.map((item) => (
                  <RecommendationCard
                    key={item.id}
                    item={item}
                    travelers={prefs.travelers}
                    inItinerary={itineraryDestIds.has(item.id)}
                    onAddToItinerary={handleAddRecommendation}
                    onRemoveFromItinerary={handleRemoveByDestination}
                    onViewOnMap={handleViewOnMap}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        )}

        {/* 5. FOOD TAB */}
        {showFoodTab && (
          <TabsContent value="food">
            {foodRecs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted-foreground">
                No food stops matched your allergy/dietary and budget filters.
                Try adjusting your dietary preferences in the planner.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {foodRecs.map((item) => (
                  <RecommendationCard
                    key={item.id}
                    item={item}
                    travelers={prefs.travelers}
                    inItinerary={itineraryDestIds.has(item.id)}
                    onAddToItinerary={handleAddRecommendation}
                    onRemoveFromItinerary={handleRemoveByDestination}
                    onViewOnMap={handleViewOnMap}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        )}

        {/* 6. TRANSPORTATION TAB */}
        {showTransportTab && (
          <TabsContent value="transportation">
            <TransportCalculatorPanel initialTravelers={prefs.travelers} />
          </TabsContent>
        )}

        {/* 7. BUDGET TAB */}
        <TabsContent value="budget">
          <BudgetSummaryView summary={budgetSummary} />
        </TabsContent>
      </Tabs>

      <CrabbyAssistant
        prefs={prefs}
        itinerary={itinerary}
        budget={budgetSummary}
        selectedDestinationId={mapHighlightId}
        onAddStop={handleAddChatStop}
        onViewOnMap={handleViewOnMap}
      />
      </div>

      <PrintableItinerary
        prefs={prefs}
        itinerary={itinerary}
        budget={budgetSummary}
        shareUrl={printShareUrl}
        weatherDays={weatherDays}
      />
    </>
  );
}
