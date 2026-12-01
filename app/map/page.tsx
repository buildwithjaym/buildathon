"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MapPin } from "lucide-react";
import { CrabbyAssistant } from "@/components/brand/crabby-assistant";
import { Badge } from "@/components/ui/badge";

const TourismMap = dynamic(
  () => import("@/components/map/tourism-map").then((m) => m.TourismMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[540px] w-full items-center justify-center rounded-2xl border border-border bg-white text-sm font-medium text-muted-foreground">
        Loading interactive Zamboanga map...
      </div>
    ),
  },
);

function MapPageInner() {
  const searchParams = useSearchParams();
  const highlightId = searchParams.get("highlight");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge className="bg-crabby-cream text-crabby-black">
            <MapPin className="mr-1 h-3.5 w-3.5 text-crabby-red" />
            MapLibre GL + CARTO Basemap
          </Badge>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-crabby-black sm:text-3xl">
            Interactive Zamboanga Tourism Map
          </h1>
          <p className="text-sm text-muted-foreground">
            Click any marker or sidebar card to inspect locations, estimated
            fees, and local tips.
          </p>
        </div>
      </div>

      <TourismMap initialHighlightId={highlightId} />
      <CrabbyAssistant selectedDestinationId={highlightId} className="bottom-16 lg:bottom-4" />
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 text-sm text-muted-foreground">
          Loading map view...
        </div>
      }
    >
      <MapPageInner />
    </Suspense>
  );
}
