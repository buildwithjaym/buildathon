"use client";

import { MapPin, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn, formatPHP } from "@/lib/utils";
import type { TourismEntry } from "@/types/destination";

interface MapSidebarProps {
  entries: TourismEntry[];
  search: string;
  onSearchChange: (val: string) => void;
  category: string;
  onCategoryChange: (cat: string) => void;
  selectedId: string | null;
  onSelect: (entry: TourismEntry) => void;
  onViewDetails: (entry: TourismEntry) => void;
}

export const MAP_CATEGORIES = [
  "All",
  "Beach & Island",
  "History & Culture",
  "Waterfalls",
  "Nature & Adventure",
  "Local Experiences",
  "Food & Dining",
];

export function MapSidebar({
  entries,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  selectedId,
  onSelect,
  onViewDetails,
}: MapSidebarProps) {
  const selectedEntry = entries.find((e) => e.id === selectedId) ?? null;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
      <div className="space-y-3 border-b border-border p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Fort Pilar, Pink Beach, Satti..."
            aria-label="Search map destinations"
            className="h-9 bg-background pl-9 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {MAP_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  active
                    ? "border-crabby-red bg-crabby-red text-white"
                    : "border-border bg-muted/40 text-foreground/80 hover:bg-crabby-cream",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected destination highlight card */}
      {selectedEntry && (
        <div className="space-y-2.5 border-b border-border bg-crabby-cream/45 p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Badge className="bg-crabby-red text-white text-[10px]">
                Selected Spot
              </Badge>
              <h3 className="mt-1 text-sm font-extrabold text-crabby-black">
                {selectedEntry.name}
              </h3>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {selectedEntry.shortDescription}
          </p>
          <button
            type="button"
            onClick={() => onViewDetails(selectedEntry)}
            className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-crabby-red px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-crabby-red/90 active:scale-[0.99]"
          >
            View Details
          </button>
        </div>
      )}

      {/* Destination list */}
      <div className="flex-1 divide-y divide-border overflow-y-auto">
        {entries.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No matching Zamboanga spots found.
          </div>
        ) : (
          entries.map((entry) => {
            const active = entry.id === selectedId;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelect(entry)}
                className={cn(
                  "flex w-full items-start gap-3 p-3.5 text-left transition-colors",
                  active
                    ? "bg-crabby-cream/70 ring-1 ring-inset ring-crabby-red/30"
                    : "hover:bg-muted/35",
                )}
              >
                <img
                  src={entry.image}
                  alt={entry.name}
                  className="h-14 w-16 shrink-0 rounded-lg border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-crabby-black">
                      {entry.name}
                    </p>
                    <span className="shrink-0 font-mono text-xs font-bold text-crabby-green">
                      {entry.pricingUnit === "free"
                        ? "Free"
                        : formatPHP(entry.estimatedPrice)}
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0 text-crabby-red" />
                    {entry.location}
                  </p>
                  <span className="mt-1 inline-block rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/75">
                    {entry.category}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}