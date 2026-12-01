"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Clock,
  Info,
  MapPin,
  Navigation,
  Sparkles,
  Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatPHP } from "@/lib/utils";
import type { TourismEntry } from "@/types/destination";

interface DestinationCardProps {
  destination: TourismEntry;
}

export function DestinationCard({ destination }: DestinationCardProps) {
  const [imgError, setImgError] = useState(false);

  const priceText =
    destination.pricingUnit === "free"
      ? "Free entry"
      : `${formatPHP(destination.estimatedPrice)}${destination.pricingUnit === "per_person"
        ? " / person"
        : destination.pricingUnit === "per_room"
          ? " / room"
          : " / group"
      }`;

  return (
    <Card className="group flex h-full flex-col overflow-hidden border-border bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-crabby-cream/60">
        {!imgError ? (
          <img
            src={destination.image}
            alt={destination.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-crabby-cream/80 p-4 text-center">
            <MapPin className="h-8 w-8 text-crabby-red" />
            <span className="mt-2 text-xs font-semibold text-crabby-black">
              {destination.name}
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <Badge className="bg-white/95 text-crabby-black shadow-sm hover:bg-white">
            {destination.category}
          </Badge>
        </div>
        <div className="absolute right-3 bottom-3">
          <Badge className="bg-crabby-green text-white shadow-sm">
            {priceText}
          </Badge>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold tracking-tight text-crabby-black">
            {destination.name}
          </h3>
        </div>
        <p className="mt-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-crabby-red" />
          <span className="line-clamp-1">{destination.location}</span>
        </p>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {destination.shortDescription}
        </p>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-2 border-t border-border/60 bg-muted/20 px-5 py-3.5">
        <Dialog>
          <DialogTrigger
            render={
              <Button
                variant="default"
                className="min-h-11 w-full rounded-xl bg-crabby-red px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-crabby-red/90 hover:shadow active:scale-[0.99]"
              />
            }
          >
            View Details
          </DialogTrigger>
          <DialogContent className="max-h-[85vh] overflow-y-auto bg-white sm:max-w-xl">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-crabby-cream text-crabby-black">
                  {destination.category}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {destination.verificationStatus === "provisional"
                    ? "Provisional estimate"
                    : "Verified info"}
                </Badge>
              </div>
              <DialogTitle className="mt-2 text-xl font-bold text-crabby-black">
                {destination.name}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-1.5 text-sm">
                <MapPin className="h-4 w-4 text-crabby-red" />
                {destination.location}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              {!imgError && (
                <div className="overflow-hidden rounded-xl border border-border">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <p className="text-sm leading-relaxed text-foreground">
                {destination.description}
              </p>

              <div className="grid gap-3 rounded-xl bg-crabby-cream/40 p-3.5 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Tag className="mt-0.5 h-4 w-4 text-crabby-red" />
                  <div>
                    <p className="font-semibold text-crabby-black">
                      Indicative Fee
                    </p>
                    <p className="text-muted-foreground">{priceText}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 text-crabby-green" />
                  <div>
                    <p className="font-semibold text-crabby-black">
                      Schedule Note
                    </p>
                    <p className="text-muted-foreground">
                      {destination.operatingHours ?? "Confirm hours locally"}
                    </p>
                  </div>
                </div>
              </div>

              {destination.highlights.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold tracking-wider text-crabby-black uppercase">
                    Highlights
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                    {destination.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-crabby-green" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {destination.tips.length > 0 && (
                <div className="rounded-xl border border-border bg-muted/30 p-3.5">
                  <h4 className="flex items-center gap-1.5 text-xs font-bold text-crabby-black uppercase">
                    <Info className="h-3.5 w-3.5 text-crabby-red" />
                    Crabby Local Tips
                  </h4>
                  <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {destination.tips.map((tip) => (
                      <li key={tip}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-3 flex w-full flex-col gap-3.5 border-t border-border/70 pt-5 sm:flex-row sm:items-stretch">
                <Link
                  href={`/map?highlight=${destination.id}`}
                  className="inline-flex min-h-13 w-full flex-1 items-center justify-center gap-2.5 rounded-xl border border-crabby-black/20 bg-white px-7 py-3 text-[15px] font-semibold text-crabby-black shadow-2xs transition-all hover:border-crabby-black/35 hover:bg-crabby-cream/45 active:scale-[0.99]"
                >
                  <Navigation className="h-[18px] w-[18px] shrink-0 text-crabby-red" />
                  <span>View on Map</span>
                </Link>
                <Link
                  href="/plan"
                  className="inline-flex min-h-13 w-full flex-1 items-center justify-center gap-2.5 rounded-xl bg-crabby-red px-7 py-3 text-[15px] font-semibold text-white shadow-sm transition-all hover:bg-crabby-red/90 hover:shadow active:scale-[0.99]"
                >
                  <Sparkles className="h-[18px] w-[18px] shrink-0" />
                  <span>Plan Trip Here</span>
                </Link>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}