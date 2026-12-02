"use client";

import { Compass, Droplets, Landmark, Palmtree, Sparkles, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DestinationCategory } from "@/types/destination";

interface DestinationMarkerProps {
  name: string;
  category: DestinationCategory;
  selected: boolean;
  stopNumber?: number;
}

function CategoryPinIcon({ category }: { category: DestinationCategory }) {
  switch (category) {
    case "Beach & Island":
      return <Palmtree className="h-4 w-4" />;
    case "History & Culture":
      return <Landmark className="h-4 w-4" />;
    case "Waterfalls":
      return <Droplets className="h-4 w-4" />;
    case "Food & Dining":
      return <Utensils className="h-4 w-4" />;
    case "Nature & Adventure":
      return <Compass className="h-4 w-4" />;
    default:
      return <Sparkles className="h-4 w-4" />;
  }
}

export function DestinationMarkerPin({
  name,
  category,
  selected,
  stopNumber,
}: DestinationMarkerProps) {
  return (
    <div
      className={cn(
        "group relative flex items-center justify-center transition-transform duration-200",
        selected ? "z-20 scale-115" : "hover:scale-110",
      )}
      aria-label={name}
    >
      {typeof stopNumber === "number" && (
        <span className="absolute -top-2 -right-2 z-30 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-crabby-red px-1 text-[10px] font-extrabold text-white shadow-sm">
          {stopNumber}
        </span>
      )}
      <div
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-md transition-colors",
          selected
            ? "bg-crabby-red text-white ring-4 ring-crabby-red/30"
            : category === "Food & Dining"
              ? "bg-crabby-black text-crabby-cream"
              : "bg-crabby-green text-white",
        )}
      >
        <CategoryPinIcon category={category} />
      </div>
      <span
        className={cn(
          "pointer-events-none absolute -bottom-1.5 h-2.5 w-2.5 rotate-45 border-r border-b border-white",
          selected
            ? "bg-crabby-red"
            : category === "Food & Dining"
              ? "bg-crabby-black"
              : "bg-crabby-green",
        )}
      />
    </div>
  );
}
