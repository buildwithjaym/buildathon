"use client";

import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bus,
  MapPin,
  Navigation,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatPHP } from "@/lib/utils";
import type { ItineraryItem } from "@/types/recommendation";

interface ItineraryItemCardProps {
  item: ItineraryItem;
  travelers: number;
  stopNumber?: number;
  animationIndex?: number;
  weatherAlert?: { tone: "warning" | "danger"; message: string } | null;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  onViewMap: (destinationId: string) => void;
}

const SLOT_COLORS: Record<ItineraryItem["slot"], string> = {
  Morning: "bg-amber-100 text-amber-900 border-amber-200",
  Lunch: "bg-crabby-cream text-crabby-black border-amber-300",
  Afternoon: "bg-emerald-100 text-emerald-900 border-emerald-200",
  Evening: "bg-slate-900 text-white border-slate-800",
};

export function ItineraryItemCard({
  item,
  travelers,
  stopNumber,
  animationIndex = 0,
  weatherAlert,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onRemove,
  onViewMap,
}: ItineraryItemCardProps) {
  return (
    <div
      style={{ animationDelay: `${animationIndex * 110}ms` }}
      className="animate-stop-reveal relative rounded-2xl border border-border bg-white p-4 shadow-2xs transition-all hover:border-crabby-red/35 hover:shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {typeof stopNumber === "number" && (
              <Badge className="bg-crabby-red text-[11px] font-extrabold tracking-wide text-white uppercase">
                Stop {stopNumber}
              </Badge>
            )}
            <Badge
              variant="outline"
              className={cn("text-[11px] font-bold", SLOT_COLORS[item.slot])}
            >
              {item.slot}
            </Badge>
            <Badge className="bg-muted text-crabby-black text-[11px]">
              {item.category}
            </Badge>
            {item.isSharedCost && travelers > 1 && (
              <Badge className="bg-crabby-green/15 text-crabby-green text-[11px]">
                Shared Group Cost
              </Badge>
            )}
          </div>

          <h4 className="text-base font-extrabold text-crabby-black">
            {item.title}
          </h4>

          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-crabby-red" />
            {item.location}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
          <div className="text-left sm:text-right">
            <p className="font-mono text-base font-extrabold text-crabby-red">
              {item.estimatedGroupCost === 0
                ? "Free"
                : formatPHP(item.estimatedGroupCost)}
            </p>
            {item.estimatedGroupCost > 0 && (
              <p className="font-mono text-[11px] text-muted-foreground">
                ~{formatPHP(item.estimatedPerPersonCost)} / person
              </p>
            )}
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={onMoveUp}
              disabled={!canMoveUp}
              aria-label={`Move ${item.title} earlier`}
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={onMoveDown}
              disabled={!canMoveDown}
              aria-label={`Move ${item.title} later`}
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              onClick={() => onViewMap(item.destinationId)}
              aria-label={`View ${item.title} on map`}
            >
              <Navigation className="h-3.5 w-3.5 text-crabby-green" />
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="icon-xs"
              onClick={onRemove}
              aria-label={`Remove ${item.title} from itinerary`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        <Bus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-crabby-green" />
        <span>{item.transportationNotes}</span>
      </div>

      {weatherAlert && (
        <div
          className={cn(
            "mt-2 flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px]",
            weatherAlert.tone === "danger"
              ? "border-red-200 bg-red-50/80 text-red-950"
              : "border-amber-200 bg-amber-50/80 text-amber-950",
          )}
        >
          <AlertTriangle
            className={cn(
              "mt-0.5 h-3.5 w-3.5 shrink-0",
              weatherAlert.tone === "danger" ? "text-red-700" : "text-amber-700",
            )}
          />
          <span>{weatherAlert.message}</span>
        </div>
      )}

      {item.warnings.length > 0 && (
        <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
          <span>{item.warnings[0]}</span>
        </div>
      )}
    </div>
  );
}
