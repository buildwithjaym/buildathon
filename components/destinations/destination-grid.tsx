"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { DestinationCard } from "@/components/destinations/destination-card";
import { Input } from "@/components/ui/input";
import { filterDestinationsForExplore } from "@/lib/destination-filter";
import { cn } from "@/lib/utils";
import type { TourismEntry } from "@/types/destination";

interface DestinationGridProps {
  entries: TourismEntry[];
}

const CATEGORIES = [
  "All",
  "Beach & Island",
  "History & Culture",
  "Waterfalls",
  "Nature & Adventure",
  "Local Experiences",
  "Food & Dining",
];

export function DestinationGrid({ entries }: DestinationGridProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(
    () => filterDestinationsForExplore(entries, search, category),
    [entries, search, category],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Zamboanga spots, barangays, or food..."
              aria-label="Search destinations"
              className="h-10 bg-background pl-9"
            />
          </div>
          <Link
            href="/map"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-crabby-green/40 bg-crabby-green/10 px-4 text-sm font-semibold text-crabby-black transition-colors hover:bg-crabby-green/20"
          >
            <MapPin className="h-4 w-4 text-crabby-green" />
            Open Interactive Map
          </Link>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-crabby-red bg-crabby-red text-white shadow-xs"
                    : "border-border bg-muted/40 text-foreground/80 hover:bg-crabby-cream/70",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center">
          <p className="text-base font-bold text-crabby-black">
            No Zamboanga spots matched &ldquo;{search}&rdquo;
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try clearing the search box or choosing another category.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <DestinationCard key={item.id} destination={item} />
          ))}
        </div>
      )}
    </div>
  );
}
