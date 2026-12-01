"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  MapPin,
  Navigation,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { cn, formatPHP } from "@/lib/utils";
import type { RecommendationItem } from "@/types/recommendation";

interface RecommendationCardProps {
  item: RecommendationItem;
  travelers: number;
  inItinerary: boolean;
  onAddToItinerary: (item: RecommendationItem) => void;
  onRemoveFromItinerary: (destinationId: string) => void;
  onViewOnMap: (destinationId: string) => void;
}

export function RecommendationCard({
  item,
  travelers,
  inItinerary,
  onAddToItinerary,
  onRemoveFromItinerary,
  onViewOnMap,
}: RecommendationCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToItinerary(item);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden border-border bg-white transition-all hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-crabby-cream/50">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge className="bg-white/95 text-crabby-black shadow-xs">
            {item.category}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          <Badge className="bg-crabby-red text-white font-mono text-xs font-bold shadow-xs">
            {item.matchScore}% Match
          </Badge>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div>
          <h3 className="text-lg font-extrabold text-crabby-black leading-snug">
            {item.name}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-crabby-red" />
            <span className="line-clamp-1">{item.location}</span>
          </p>
        </div>

        <p className="text-sm leading-relaxed text-muted-foreground">
          {item.shortDescription}
        </p>

        {/* Estimated cost box */}
        <div className="flex items-center justify-between rounded-xl bg-crabby-cream/55 px-3.5 py-2.5">
          <div>
            <p className="text-[11px] font-semibold text-muted-foreground uppercase">
              Est. Group ({travelers} pax)
            </p>
            <p className="font-mono text-base font-extrabold text-crabby-black">
              {item.estimatedGroupCost === 0
                ? "Free"
                : formatPHP(item.estimatedGroupCost)}
            </p>
          </div>
          {item.estimatedGroupCost > 0 && (
            <div className="text-right">
              <p className="text-[11px] font-semibold text-muted-foreground uppercase">
                Per Person
              </p>
              <p className="font-mono text-sm font-bold text-crabby-green">
                ~{formatPHP(item.estimatedPerPersonCost)}
              </p>
            </div>
          )}
        </div>

        {/* Why Crabby recommends it */}
        <div className="rounded-xl border border-crabby-green/25 bg-crabby-green/5 p-3 text-xs">
          <p className="flex items-center gap-1 font-bold text-crabby-green">
            <Sparkles className="h-3.5 w-3.5" />
            Why Crabby recommends it
          </p>
          <p className="mt-1 leading-relaxed text-crabby-black">
            {item.reason}
          </p>
        </div>

        {/* Warnings & allergen notices */}
        {item.warnings.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] text-amber-950">
            <div className="flex items-start gap-1.5">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
              <div className="space-y-1">
                {item.warnings.slice(0, 2).map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="grid grid-cols-2 gap-2 border-t border-border/60 bg-muted/20 p-3.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewOnMap(item.id)}
          className="font-semibold"
        >
          <Navigation className="mr-1.5 h-3.5 w-3.5 text-crabby-green" />
          View on Map
        </Button>

        {inItinerary ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onRemoveFromItinerary(item.id)}
            className={cn(
              "border-crabby-green/50 bg-crabby-green/10 font-semibold text-crabby-black hover:border-red-300 hover:bg-red-50 hover:text-red-700",
            )}
          >
            {justAdded ? (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5 text-crabby-green" />
                Added!
              </>
            ) : (
              <>
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                In Itinerary
              </>
            )}
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            onClick={handleAdd}
            className="bg-crabby-red font-semibold text-white hover:bg-crabby-red/90"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add to Itinerary
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
