"use client";

import { useState } from "react";
import { ArrowDown, Calendar, Plus, RotateCcw, Sparkles } from "lucide-react";
import { ItineraryItemCard } from "@/components/itinerary/itinerary-item";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createItineraryItemByDestinationId } from "@/lib/itinerary-generator";
import { getAllTourismEntries } from "@/lib/recommendation-engine";
import { formatPHP } from "@/lib/utils";
import type {
  ItineraryItem,
  ItinerarySlot,
  RecommendationItem,
} from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

interface ItineraryTimelineProps {
  prefs: TripPreferences;
  items: ItineraryItem[];
  recommendations: RecommendationItem[];
  onUpdateItems: (next: ItineraryItem[]) => void;
  onReset: () => void;
  onViewMap: (destinationId: string) => void;
}

const SLOTS: ItinerarySlot[] = ["Morning", "Lunch", "Afternoon", "Evening"];

export function ItineraryTimeline({
  prefs,
  items,
  recommendations,
  onUpdateItems,
  onReset,
  onViewMap,
}: ItineraryTimelineProps) {
  const allOptions = getAllTourismEntries();
  const [selectedAddId, setSelectedAddId] = useState(
    recommendations[0]?.id ?? allOptions[0]?.id ?? "fort-pilar",
  );
  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedSlot, setSelectedSlot] = useState<ItinerarySlot>("Afternoon");
  const [animCycle, setAnimCycle] = useState(0);

  const days = Array.from(
    { length: Math.max(1, prefs.durationDays) },
    (_, i) => i + 1,
  );

  const handleMove = (day: number, indexInDay: number, direction: -1 | 1) => {
    const dayItems = items.filter((i) => i.day === day);
    const otherItems = items.filter((i) => i.day !== day);
    const targetIdx = indexInDay + direction;
    if (targetIdx < 0 || targetIdx >= dayItems.length) return;

    const reordered = [...dayItems];
    const [moved] = reordered.splice(indexInDay, 1);
    reordered.splice(targetIdx, 0, moved);

    // Swap slots if helpful so timeline stays intuitive
    const updatedDay = reordered.map((item, idx) => ({
      ...item,
      slot: SLOTS[Math.min(SLOTS.length - 1, idx)] ?? item.slot,
    }));

    const merged = [...otherItems, ...updatedDay].sort((a, b) => a.day - b.day);
    onUpdateItems(merged);
  };

  const handleRemove = (id: string) => {
    onUpdateItems(items.filter((i) => i.id !== id));
  };

  const handleAddStop = () => {
    const created = createItineraryItemByDestinationId(
      selectedAddId,
      selectedDay,
      selectedSlot,
      prefs,
      recommendations,
    );
    if (!created) return;

    const slotOrder: Record<ItinerarySlot, number> = {
      Morning: 0,
      Lunch: 1,
      Afternoon: 2,
      Evening: 3,
    };

    const next = [...items, created].sort((a, b) => {
      if (a.day !== b.day) return a.day - b.day;
      return slotOrder[a.slot] - slotOrder[b.slot];
    });
    onUpdateItems(next);
  };

  return (
    <div className="space-y-6">
      {/* Add Activity Control Bar */}
      <div className="rounded-2xl border border-border bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="add-stop-select"
                className="mb-1 block text-xs font-bold text-crabby-black uppercase"
              >
                Add Destination or Meal
              </label>
              <select
                id="add-stop-select"
                value={selectedAddId}
                onChange={(e) => setSelectedAddId(e.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                {allOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name} ({opt.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="add-day-select"
                className="mb-1 block text-xs font-bold text-crabby-black uppercase"
              >
                Day
              </label>
              <select
                id="add-day-select"
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                {days.map((d) => (
                  <option key={d} value={d}>
                    Day {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="add-slot-select"
                className="mb-1 block text-xs font-bold text-crabby-black uppercase"
              >
                Time Slot
              </label>
              <select
                id="add-slot-select"
                value={selectedSlot}
                onChange={(e) =>
                  setSelectedSlot(e.target.value as ItinerarySlot)
                }
                className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm"
              >
                {SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={handleAddStop}
              className="h-9 bg-crabby-red px-4 text-xs font-bold text-white hover:bg-crabby-red/90"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Add to Itinerary
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAnimCycle((c) => c + 1)}
              className="h-9 text-xs font-semibold"
            >
              <Sparkles className="mr-1.5 h-3.5 w-3.5 text-crabby-red" />
              Replay Animation
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onReset}
              className="h-9 text-xs font-semibold"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset Auto Plan
            </Button>
          </div>
        </div>
      </div>

      {/* Day-by-Day Timeline */}
      <div key={animCycle} className="space-y-8">
        {days.map((day) => {
          const dayItems = items.filter((item) => item.day === day);
          const daySubtotal = dayItems.reduce(
            (sum, i) => sum + i.estimatedGroupCost,
            0,
          );

          return (
            <section key={day} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-crabby-cream/60 px-4 py-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-crabby-red" />
                  <h3 className="text-base font-extrabold text-crabby-black">
                    Day {day}: Stop 1 → Stop {Math.max(1, dayItems.length)}
                  </h3>
                  <Badge className="bg-white text-crabby-black">
                    {dayItems.length} stop{dayItems.length === 1 ? "" : "s"}
                  </Badge>
                </div>
                <span className="font-mono text-sm font-bold text-crabby-black">
                  Day Subtotal: {formatPHP(daySubtotal)}
                </span>
              </div>

              {dayItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border bg-white p-6 text-center text-sm text-muted-foreground">
                  No activities scheduled for Day {day}. Use the controls above
                  or Recommendation cards to add stops.
                </div>
              ) : (
                <div className="space-y-2 pl-1 sm:pl-3">
                  {dayItems.map((item, idx) => (
                    <div key={`${item.id}-${animCycle}`} className="relative flex gap-3 sm:gap-4">
                      {/* Numbered Stop Node + Animated Connector Rail */}
                      <div className="flex flex-col items-center pt-4">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-crabby-red text-xs font-extrabold text-white shadow-sm ring-4 ring-crabby-cream">
                          {idx + 1}
                        </span>
                        {idx < dayItems.length - 1 && (
                          <div className="my-1.5 flex flex-1 flex-col items-center">
                            <div className="animate-route-flow-y min-h-[28px] w-[3px] flex-1 rounded-full" />
                            <ArrowDown className="mt-0.5 h-3.5 w-3.5 text-crabby-red" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pb-2">
                        <ItineraryItemCard
                          item={item}
                          travelers={prefs.travelers}
                          stopNumber={idx + 1}
                          animationIndex={idx}
                          canMoveUp={idx > 0}
                          canMoveDown={idx < dayItems.length - 1}
                          onMoveUp={() => handleMove(day, idx, -1)}
                          onMoveDown={() => handleMove(day, idx, 1)}
                          onRemove={() => handleRemove(item.id)}
                          onViewMap={onViewMap}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
