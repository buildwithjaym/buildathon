"use client";

import {
  BedDouble,
  Bus,
  Compass,
  MapPinned,
  UtensilsCrossed,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import type { ServiceNeeded } from "@/types/trip";

interface ServicesSelectorProps {
  selected: ServiceNeeded[];
  onChange: (next: ServiceNeeded[]) => void;
}

const SERVICE_OPTIONS: Array<{
  id: ServiceNeeded;
  description: string;
  icon: typeof MapPinned;
}> = [
  {
    id: "Tourist Attractions",
    description: "Islands, forts, waterfalls, and heritage sites",
    icon: MapPinned,
  },
  {
    id: "Transportation Guide",
    description: "Jeepneys, pakyaw tricycles, boats, and ride apps",
    icon: Bus,
  },
  {
    id: "Restaurants and Food",
    description: "Satti, seafood restaurants, stalls, and desserts",
    icon: UtensilsCrossed,
  },
  {
    id: "Hotels and Accommodation",
    description: "Budget inns, barkada transient stays, city hotels",
    icon: BedDouble,
  },
  {
    id: "Activities and Experiences",
    description: "Weaving demos, eco-tours, and coastal walks",
    icon: Compass,
  },
];

export function ServicesSelector({ selected, onChange }: ServicesSelectorProps) {
  const toggleService = (service: ServiceNeeded) => {
    if (selected.includes(service)) {
      onChange(selected.filter((item) => item !== service));
    } else {
      onChange([...selected, service]);
    }
  };

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {SERVICE_OPTIONS.map((item) => {
        const checked = selected.includes(item.id);
        return (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => toggleService(item.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleService(item.id);
              }
            }}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all select-none",
              checked
                ? "border-crabby-green bg-crabby-green/10 ring-1 ring-crabby-green/30"
                : "border-border bg-white hover:bg-muted/30",
            )}
          >
            <Checkbox
              checked={checked}
              onCheckedChange={() => toggleService(item.id)}
              aria-label={item.id}
              className="mt-0.5"
            />
            <div className="flex-1">
              <div className="flex items-center gap-1.5">
                <item.icon className="h-4 w-4 text-crabby-red" />
                <span className="text-sm font-bold text-crabby-black">
                  {item.id}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
