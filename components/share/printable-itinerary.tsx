import { QRCodeSVG } from "qrcode.react";
import {
  formatTripDateRange,
  getTripDayDates,
} from "@/lib/trip-dates";
import { weatherForDay, type DayWeather } from "@/lib/weather";
import { cn, formatPHP } from "@/lib/utils";
import type {
  BudgetSummary,
  ItineraryItem,
  ItinerarySlot,
} from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

const SLOT_ORDER: Record<ItinerarySlot, number> = {
  Morning: 0,
  Lunch: 1,
  Afternoon: 2,
  Evening: 3,
};

const PRESET_LABELS: Record<TripPreferences["travelerPreset"], string> = {
  solo: "Solo Explorer",
  couple: "Couple's Escape",
  barkada: "Barkada Adventure",
  group: "Group Adventure",
};

interface PrintableItineraryProps {
  prefs: TripPreferences;
  itinerary: ItineraryItem[];
  budget: BudgetSummary;
  shareUrl: string;
  weatherDays?: DayWeather[];
  className?: string;
}

export function PrintableItinerary({
  prefs,
  itinerary,
  budget,
  shareUrl,
  weatherDays,
  className,
}: PrintableItineraryProps) {
  const days = Array.from(
    { length: Math.max(1, prefs.durationDays) },
    (_, index) => index + 1,
  );
  const allergyNotes = [
    ...prefs.allergies,
    ...(prefs.customAllergy.trim() ? [prefs.customAllergy.trim()] : []),
  ];
  const hasDietaryNote =
    allergyNotes.length > 0 ||
    prefs.dietaryPreference !== "No Specific Preference";
  const tripLabel =
    PRESET_LABELS[prefs.travelerPreset] ?? PRESET_LABELS.group;
  const tripDates = getTripDayDates(prefs.startDate, prefs.durationDays);
  const tripDateRange = formatTripDateRange(
    prefs.startDate,
    prefs.durationDays,
  );

  return (
    <section
      aria-label="Printable Zamboanga itinerary"
      className={cn(
        "mx-auto hidden max-w-4xl bg-white px-6 py-8 text-[12px] leading-relaxed text-crabby-black print:block",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-6 border-b-2 border-crabby-red pb-4">
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.22em] text-crabby-red uppercase">
            CRABBY · Zamboanga Budget Buddy
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
            {prefs.durationDays}-Day Zamboanga {tripLabel}
          </h1>
          <p className="mt-0.5 text-[11px] font-semibold text-crabby-green">
            Explore More. Spend Smarter.
          </p>
          <p className="mt-2 text-[11px] text-neutral-600">
            Prepared for {prefs.travelers} traveler
            {prefs.travelers > 1 ? "s" : ""} · {itinerary.length} planned stop
            {itinerary.length === 1 ? "" : "s"}
            {tripDateRange ? ` · ${tripDateRange}` : ""}
          </p>
        </div>

        {shareUrl && (
          <div className="shrink-0 text-center">
            <QRCodeSVG
              value={shareUrl}
              size={150}
              level="M"
              marginSize={3}
              bgColor="#FFFFFF"
              fgColor="#171717"
              title="QR code for this CRABBY trip"
            />
            <p className="mt-1 text-[8px] font-bold tracking-wide text-neutral-500 uppercase">
              Scan for live plan
            </p>
          </div>
        )}
      </header>

      <div className="mt-4 grid grid-cols-4 gap-2">
        <div className="rounded border border-neutral-300 px-2.5 py-2">
          <p className="text-[8px] font-bold tracking-wide text-neutral-500 uppercase">
            Duration
          </p>
          <p className="text-sm font-extrabold">
            {prefs.durationDays} day{prefs.durationDays > 1 ? "s" : ""}
          </p>
        </div>
        <div className="rounded border border-neutral-300 px-2.5 py-2">
          <p className="text-[8px] font-bold tracking-wide text-neutral-500 uppercase">
            Travelers
          </p>
          <p className="text-sm font-extrabold">{prefs.travelers}</p>
        </div>
        <div className="rounded border border-neutral-300 px-2.5 py-2">
          <p className="text-[8px] font-bold tracking-wide text-neutral-500 uppercase">
            Total budget
          </p>
          <p className="text-sm font-extrabold">
            {formatPHP(budget.availableGroupBudget)}
          </p>
        </div>
        <div className="rounded border border-neutral-300 px-2.5 py-2">
          <p className="text-[8px] font-bold tracking-wide text-neutral-500 uppercase">
            Est. per person
          </p>
          <p className="text-sm font-extrabold text-crabby-green">
            {formatPHP(budget.estimatedIndividualExpenses)}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded border border-neutral-300 bg-neutral-50 px-3 py-2">
        <p className="font-bold">
          Estimated total:{" "}
          <span className="font-mono">
            {formatPHP(budget.totalGroupExpenses)}
          </span>
        </p>
        <p
          className={cn(
            "font-bold",
            budget.isOverBudget ? "text-crabby-red" : "text-crabby-green",
          )}
        >
          {budget.isOverBudget ? "Over budget by " : "Buffer remaining: "}
          <span className="font-mono">
            {formatPHP(Math.abs(budget.remainingGroupBudget))}
          </span>
        </p>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-neutral-600">
        {budget.categoryBreakdown
          .filter((category) => category.groupAmount > 0)
          .map((category) => (
            <span key={category.key}>
              <strong className="text-crabby-black">{category.label}:</strong>{" "}
              {formatPHP(category.groupAmount)}
            </span>
          ))}
      </div>

      {hasDietaryNote && (
        <div className="mt-3 rounded border border-amber-400 bg-amber-50 px-3 py-2 text-[10px] text-amber-950">
          <strong>Allergy &amp; dietary guardrails:</strong>{" "}
          {allergyNotes.length > 0
            ? allergyNotes.join(", ")
            : "No listed allergens"}
          {prefs.dietaryPreference !== "No Specific Preference"
            ? ` · ${prefs.dietaryPreference}`
            : ""}
          . Crabby filters confirmed matches, but always confirm ingredients and
          cross-contact on site.
        </div>
      )}

      <div className="mt-5 space-y-5">
        {days.map((day) => {
          const dayItems = itinerary
            .filter((item) => item.day === day)
            .sort(
              (a, b) =>
                SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] ||
                a.title.localeCompare(b.title),
            );
          const daySubtotal = dayItems.reduce(
            (sum, item) => sum + item.estimatedGroupCost,
            0,
          );
          const dayDate = tripDates[day - 1];
          const dayWeather = weatherForDay(weatherDays, day);

          return (
            <section key={day} className="break-inside-avoid">
              <div className="flex items-center justify-between border-b border-neutral-400 pb-1">
                <h2 className="text-sm font-extrabold tracking-tight">
                  Day {day} · Stop 1 → Stop {Math.max(1, dayItems.length)}
                </h2>
                <p className="font-mono text-[10px] font-bold text-neutral-600">
                  Stops: {formatPHP(daySubtotal)}
                </p>
              </div>
              {(dayDate || dayWeather) && (
                <p className="mt-1 text-[10px] font-semibold text-neutral-600">
                  {dayDate ? dayDate.longLabel : ""}
                  {dayWeather
                    ? `${dayDate ? " · " : ""}${
                        dayWeather.label
                      } · ${Math.round(dayWeather.tempMaxC)}°C · ${Math.round(
                        dayWeather.precipitationProbability,
                      )}% rain${dayWeather.source === "climatology" ? " (seasonal estimate)" : ""}`
                    : ""}
                </p>
              )}

              {dayItems.length === 0 ? (
                <p className="mt-2 text-[11px] text-neutral-500 italic">
                  No stops scheduled yet.
                </p>
              ) : (
                <div className="mt-2 space-y-2.5">
                  {dayItems.map((item, index) => (
                    <article
                      key={item.id}
                      className="break-inside-avoid border-l-4 border-crabby-red pl-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[9px] font-extrabold tracking-wide text-crabby-red uppercase">
                            Stop {index + 1} · {item.slot} · {item.category}
                          </p>
                          <h3 className="text-[13px] font-extrabold">
                            {item.title}
                          </h3>
                          <p className="text-[10px] text-neutral-600">
                            {item.location}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-xs font-extrabold">
                            {item.estimatedGroupCost === 0
                              ? "Free"
                              : formatPHP(item.estimatedGroupCost)}
                          </p>
                          {item.estimatedGroupCost > 0 && (
                            <p className="font-mono text-[9px] text-neutral-500">
                              ~{formatPHP(item.estimatedPerPersonCost)}/pax
                            </p>
                          )}
                        </div>
                      </div>

                      <p className="mt-1 text-[10px] text-neutral-600">
                        <strong className="text-crabby-black">Transit:</strong>{" "}
                        {item.transportationNotes}
                      </p>

                      {item.warnings.length > 0 && (
                        <p className="mt-0.5 text-[9px] font-semibold text-amber-800">
                          Note: {item.warnings.join(" ")}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <footer className="mt-6 border-t border-neutral-400 pt-3 text-[9px] leading-relaxed text-neutral-600">
        <p>
          <strong className="text-crabby-black">Important:</strong> All prices,
          fares, boat capacities, and operating hours are indicative estimates.
          Confirm current rates, schedules, registration rules, and allergen
          details with local tourism offices and service providers before
          traveling.
        </p>
        {shareUrl && (
          <p className="mt-1 break-all font-mono text-[8px] text-neutral-500">
            Live plan: {shareUrl}
          </p>
        )}
        <p className="mt-1 text-center font-bold text-crabby-red">
          CRABBY — The Zamboanga Budget Buddy · Explore More. Spend Smarter.
        </p>
      </footer>
    </section>
  );
}
