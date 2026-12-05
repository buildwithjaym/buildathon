"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarDays,
  CheckCircle2,
  CloudSun,
  MapPin,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { AnimatedCrabbySvg } from "@/components/brand/crabby-preloader";
import { AllergySelector } from "@/components/planner/allergy-selector";
import { BudgetSlider } from "@/components/planner/budget-slider";
import { InterestSelector } from "@/components/planner/interest-selector";
import { ServicesSelector } from "@/components/planner/services-selector";
import { TravelerSelector } from "@/components/planner/traveler-selector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { generateItinerary } from "@/lib/itinerary-generator";
import { generateRecommendations } from "@/lib/recommendation-engine";
import {
  hashPreferences,
  loadTripPreferences,
  saveItinerary,
  saveTripPreferences,
} from "@/lib/storage";
import {
  formatTripDateRange,
  getNextWeekendStart,
  getSuggestedStartDate,
  getTripDayDates,
  isValidISODate,
} from "@/lib/trip-dates";
import { cn, formatPHP, getBudgetTotals, getDefaultPresetPreferences } from "@/lib/utils";
import type { TripPreferences } from "@/types/trip";

const STEPS = [
  { id: 1, title: "STEP 1 — Your Trip" },
  { id: 2, title: "STEP 2 — Your Preferences" },
  { id: 3, title: "STEP 3 — Review and Generate" },
];

export function TripPlanner() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [prefs, setPrefs] = useState<TripPreferences>(() =>
    getDefaultPresetPreferences("barkada"),
  );
  const [activePresetLabel, setActivePresetLabel] = useState<string | null>(
    null,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStage, setGenStage] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = loadTripPreferences();
      if (saved) {
        setPrefs({
          ...saved,
          startDate: isValidISODate(saved.startDate)
            ? saved.startDate
            : getSuggestedStartDate(),
        });
      } else {
        setPrefs((current) => ({
          ...current,
          startDate: getSuggestedStartDate(),
        }));
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const { totalGroupBudget, perPersonBudget } = getBudgetTotals(prefs);
  const tripDayDates = getTripDayDates(prefs.startDate, prefs.durationDays);

  const applyPreset = (preset: "solo" | "barkada") => {
    const next = {
      ...getDefaultPresetPreferences(preset),
      startDate: getSuggestedStartDate(),
    };
    setPrefs(next);
    setActivePresetLabel(
      preset === "solo"
        ? "Solo Explorer preset loaded!"
        : "Barkada Adventure preset loaded!",
    );
    setErrorMsg(null);
  };

  const validatePreferences = (): string | null => {
    if (prefs.travelers < 1) {
      return "Please select at least 1 traveler.";
    }
    if (prefs.durationDays < 1 || prefs.durationDays > 4) {
      return "Trip duration must be between 1 and 4 days.";
    }
    if (prefs.startDate && !isValidISODate(prefs.startDate)) {
      return "Please choose a valid trip start date.";
    }
    if (totalGroupBudget < 500) {
      return "Please set a total budget of at least ₱500.";
    }
    if (prefs.services.length === 0) {
      return "Please select at least one service category you need.";
    }
    if (prefs.interests.length === 0) {
      return "Please choose at least one travel interest.";
    }
    return null;
  };

  const handleGenerate = () => {
    const validationError = validatePreferences();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);
    setGenStage(1);

    const recResult = generateRecommendations(prefs);
    const itinerary = generateItinerary(prefs, recResult.recommendations);
    saveTripPreferences(prefs);
    saveItinerary(itinerary, hashPreferences(prefs));

    window.setTimeout(() => setGenStage(2), 380);
    window.setTimeout(() => setGenStage(3), 780);
    window.setTimeout(() => {
      router.push("/results");
    }, 1250);
  };

  if (isGenerating) {
    const stages = [
      { id: 1, label: "Checking budget caps & allergy filters" },
      { id: 2, label: "Sequencing Stop 1 → Stop 2 → Stop 3" },
      { id: 3, label: "Splitting shared boats & local fares" },
    ];
    const progressPct = genStage === 1 ? 38 : genStage === 2 ? 74 : 96;

    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-crabby-red/20 bg-gradient-to-b from-crabby-cream/55 to-white px-6 py-12 text-center shadow-xl">
        <AnimatedCrabbySvg className="h-36 w-44" />
        <h2 className="mt-3 text-2xl font-extrabold text-crabby-black">
          Crabby is sequencing your Zamboanga stops...
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Tailoring{" "}
          <span className="font-semibold text-crabby-red">
            {formatPHP(totalGroupBudget)}
          </span>{" "}
          for{" "}
          <span className="font-semibold text-crabby-black">
            {prefs.travelers} traveler{prefs.travelers > 1 ? "s" : ""}
          </span>{" "}
          across {prefs.durationDays} day{prefs.durationDays > 1 ? "s" : ""}.
        </p>

        <div className="mt-6 w-full max-w-sm space-y-2 text-left">
          {stages.map((s) => {
            const active = genStage >= s.id;
            return (
              <div
                key={s.id}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all duration-300",
                  active
                    ? "border-crabby-green/40 bg-white text-crabby-black shadow-xs"
                    : "border-border/60 bg-white/50 text-muted-foreground opacity-65",
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold text-white",
                    active ? "bg-crabby-green" : "bg-muted-foreground/40",
                  )}
                >
                  {s.id}
                </span>
                <span>{s.label}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 w-72">
          <Progress value={progressPct} className="h-2.5" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Presets Bar */}
      <div className="rounded-2xl border border-crabby-red/20 bg-crabby-cream/55 p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge className="bg-crabby-red text-white">Quick Demo Presets</Badge>
            <h2 className="mt-1.5 text-base font-bold text-crabby-black">
              Try a pre-configured Zamboanga trip in one click
            </h2>
            {activePresetLabel && (
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-crabby-green">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {activePresetLabel}
              </p>
            )}
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => applyPreset("solo")}
              className="flex flex-col rounded-xl border border-border bg-white px-4 py-2.5 text-left shadow-xs transition-all hover:border-crabby-red hover:shadow-sm"
            >
              <span className="text-xs font-extrabold tracking-wide text-crabby-red uppercase">
                Preset 1: Solo Explorer
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                1 pax • 1 day • ₱1,000 • History & Food
              </span>
            </button>

            <button
              type="button"
              onClick={() => applyPreset("barkada")}
              className="flex flex-col rounded-xl border border-border bg-white px-4 py-2.5 text-left shadow-xs transition-all hover:border-crabby-red hover:shadow-sm"
            >
              <span className="text-xs font-extrabold tracking-wide text-crabby-green uppercase">
                Preset 2: Barkada Adventure
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                5 pax • 2 days • ₱4,000 • Island, Food & Nature
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3-Step Wizard Progress Header */}
      <div className="rounded-2xl border border-border bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-2 sm:grid-cols-3">
          {STEPS.map((s) => {
            const active = step === s.id;
            const completed = step > s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStep(s.id)}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition-all",
                  active
                    ? "border-crabby-red bg-crabby-red text-white shadow-xs"
                    : completed
                      ? "border-crabby-green/40 bg-crabby-green/10 text-crabby-black"
                      : "border-border bg-muted/30 text-muted-foreground hover:text-crabby-black",
                )}
              >
                <span>{s.title}</span>
                {completed && <CheckCircle2 className="h-4 w-4 text-crabby-green" />}
              </button>
            );
          })}
        </div>
        <Progress value={(step / 3) * 100} className="mt-3 h-1.5" />
      </div>

      {/* Step Content */}
      <Card className="border-border bg-white shadow-sm">
        <CardContent className="space-y-8 p-5 sm:p-8">
          {step === 1 && (
            <>
              {/* A. Destination */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-base font-bold text-crabby-black">
                    Destination
                  </label>
                  <Badge className="bg-crabby-green text-white">
                    MVP Default City
                  </Badge>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border bg-crabby-cream/35 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-crabby-red text-white">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-crabby-black">
                        Zamboanga City, Philippines
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Islands, waterfalls, Chavacano heritage, and local culinary stops
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* B. Travel Duration */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-base font-bold text-crabby-black">
                    <Calendar className="h-4 w-4 text-crabby-red" />
                    Travel Duration
                  </label>
                  <Badge className="bg-crabby-cream text-crabby-black font-mono text-sm font-bold">
                    {prefs.durationDays} Day{prefs.durationDays > 1 ? "s" : ""}
                  </Badge>
                </div>
                <div className="rounded-xl border border-border bg-white p-4">
                  <Slider
                    min={1}
                    max={4}
                    step={1}
                    value={[prefs.durationDays]}
                    onValueChange={(val) => {
                      const next = Array.isArray(val) ? val[0] : val;
                      setPrefs((p) => ({ ...p, durationDays: Number(next) }));
                    }}
                    aria-label="Travel duration in days"
                  />
                  <div className="mt-3 flex justify-between text-xs font-semibold text-muted-foreground">
                    {[1, 2, 3, 4].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setPrefs((p) => ({ ...p, durationDays: d }))
                        }
                        className={cn(
                          "rounded-md px-2 py-1 transition-colors",
                          prefs.durationDays === d
                            ? "bg-crabby-red text-white"
                            : "hover:bg-muted",
                        )}
                      >
                        {d} Day{d > 1 ? "s" : ""}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* C. Trip Dates */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="trip-start-date"
                    className="flex items-center gap-2 text-base font-bold text-crabby-black"
                  >
                    <CalendarDays className="h-4 w-4 text-crabby-red" />
                    Trip Start Date
                  </label>
                  <Badge className="bg-sky-100 text-sky-900">
                    <CloudSun className="mr-1 h-3 w-3" />
                    Weather-aware
                  </Badge>
                </div>

                <div className="space-y-3 rounded-xl border border-border bg-white p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                      id="trip-start-date"
                      type="date"
                      value={prefs.startDate ?? ""}
                      onChange={(event) =>
                        setPrefs((current) => ({
                          ...current,
                          startDate: event.target.value || undefined,
                        }))
                      }
                      className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-semibold text-crabby-black shadow-2xs outline-none transition-colors focus-visible:border-crabby-red focus-visible:ring-2 focus-visible:ring-crabby-red/20 sm:max-w-xs"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPrefs((current) => ({
                            ...current,
                            startDate: getSuggestedStartDate(),
                          }))
                        }
                        className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-bold text-crabby-black transition-colors hover:border-crabby-red hover:text-crabby-red"
                      >
                        Tomorrow
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPrefs((current) => ({
                            ...current,
                            startDate: getNextWeekendStart(),
                          }))
                        }
                        className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-bold text-crabby-black transition-colors hover:border-crabby-red hover:text-crabby-red"
                      >
                        This weekend
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPrefs((current) => ({
                            ...current,
                            startDate: undefined,
                          }))
                        }
                        className="rounded-lg border border-dashed border-border px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-crabby-black"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {tripDayDates.length > 0 ? (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {tripDayDates.map((date) => (
                          <span
                            key={date.day}
                            className="rounded-lg bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-sky-950 ring-1 ring-sky-200"
                          >
                            Day {date.day} · {date.fullLabel}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatTripDateRange(
                          prefs.startDate,
                          prefs.durationDays,
                        )}{" "}
                        — Crabby checks the forecast and places island and
                        waterfall days on the clearest windows.
                      </p>
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Add a date to show real weekdays, a 16-day forecast, and
                      weather-smart island scheduling. Dates beyond the forecast
                      window fall back to seasonal estimates.
                    </p>
                  )}
                </div>
              </div>

              {/* C. Number of Travelers */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-base font-bold text-crabby-black">
                  <Users className="h-4 w-4 text-crabby-red" />
                  Number of Travelers
                </label>
                <TravelerSelector
                  travelers={prefs.travelers}
                  preset={prefs.travelerPreset}
                  onChange={(travelers, travelerPreset) =>
                    setPrefs((p) => ({ ...p, travelers, travelerPreset }))
                  }
                />
              </div>

              {/* D. Budget Configuration */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-base font-bold text-crabby-black">
                  <Wallet className="h-4 w-4 text-crabby-red" />
                  Available Budget
                </label>
                <BudgetSlider
                  budgetMode={prefs.budgetMode}
                  budgetTier={prefs.budgetTier}
                  budgetAmount={prefs.budgetAmount}
                  travelers={prefs.travelers}
                  onChange={({ budgetMode, budgetTier, budgetAmount }) =>
                    setPrefs((p) => ({
                      ...p,
                      budgetMode,
                      budgetTier,
                      budgetAmount,
                    }))
                  }
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              {/* E. Travel Interests */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-bold text-crabby-black">
                    What are your travel interests?
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Select one or more themes so Crabby scores matching stops higher.
                  </p>
                </div>
                <InterestSelector
                  selected={prefs.interests}
                  onChange={(interests) => setPrefs((p) => ({ ...p, interests }))}
                />
              </div>

              {/* F. Services Needed */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-base font-bold text-crabby-black">
                    Which services do you want included?
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Your results dashboard will only show the categories you select.
                  </p>
                </div>
                <ServicesSelector
                  selected={prefs.services}
                  onChange={(services) => setPrefs((p) => ({ ...p, services }))}
                />
              </div>

              {/* G. Food Allergies */}
              <AllergySelector
                allergies={prefs.allergies}
                customAllergy={prefs.customAllergy}
                dietaryPreference={prefs.dietaryPreference}
                onChange={({ allergies, customAllergy, dietaryPreference }) =>
                  setPrefs((p) => ({
                    ...p,
                    allergies,
                    customAllergy,
                    dietaryPreference,
                  }))
                }
              />
            </>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex flex-col items-start gap-4 rounded-2xl bg-crabby-cream/55 p-5 sm:flex-row sm:items-center">
                <CrabbyMascot size="md" />
                <div>
                  <h3 className="text-lg font-extrabold text-crabby-black">
                    Ready to generate your Zamboanga trip!
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Review your details below. You can still tweak anything or
                    customize your itinerary on the next screen.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-border p-4">
                  <p className="text-xs font-bold text-muted-foreground uppercase">
                    Trip Overview
                  </p>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Destination</dt>
                      <dd className="font-bold text-crabby-black">
                        {prefs.destination}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Duration</dt>
                      <dd className="font-bold text-crabby-black">
                        {prefs.durationDays} Day{prefs.durationDays > 1 ? "s" : ""}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="shrink-0 text-muted-foreground">Dates</dt>
                      <dd className="text-right font-bold text-crabby-black">
                        {formatTripDateRange(
                          prefs.startDate,
                          prefs.durationDays,
                        ) || "Not set"}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Travelers</dt>
                      <dd className="font-bold text-crabby-black">
                        {prefs.travelers} ({prefs.travelerPreset})
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Total Budget</dt>
                      <dd className="font-mono font-extrabold text-crabby-red">
                        {formatPHP(totalGroupBudget)} ({formatPHP(perPersonBudget)}
                        /pax)
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-border p-4">
                  <p className="text-xs font-bold text-muted-foreground uppercase">
                    Preferences & Safety
                  </p>
                  <div className="mt-2 space-y-2 text-xs">
                    <div>
                      <span className="font-semibold text-crabby-black">
                        Interests:{" "}
                      </span>
                      <span className="text-muted-foreground">
                        {prefs.interests.join(", ") || "None selected"}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-crabby-black">
                        Services:{" "}
                      </span>
                      <span className="text-muted-foreground">
                        {prefs.services.join(", ") || "None selected"}
                      </span>
                    </div>
                    <div>
                      <span className="font-semibold text-crabby-black">
                        Dietary / Allergies:{" "}
                      </span>
                      <span className="text-muted-foreground">
                        {prefs.allergies.length > 0 || prefs.customAllergy.trim()
                          ? [
                              ...prefs.allergies,
                              ...(prefs.customAllergy.trim()
                                ? [prefs.customAllergy.trim()]
                                : []),
                            ].join(", ")
                          : "None"}
                        {prefs.dietaryPreference !== "No Specific Preference"
                          ? ` • ${prefs.dietaryPreference}`
                          : ""}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {errorMsg}
            </div>
          )}

          {/* Footer Wizard Controls */}
          <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-2">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="h-11 px-4 font-semibold"
                >
                  <ArrowLeft className="mr-1.5 h-4 w-4" />
                  Back
                </Button>
              )}
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              {step < 3 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.min(3, s + 1))}
                  className="h-11 border-crabby-black/20 px-5 font-semibold"
                >
                  Next Step
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              )}
              <Button
                type="button"
                onClick={handleGenerate}
                className="h-11 bg-crabby-red px-6 text-sm font-bold text-white shadow-md hover:bg-crabby-red/90"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Generate My Trip
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
