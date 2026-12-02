"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronUp,
  Info,
  MapPin,
  Maximize2,
  Play,
  Route,
  Search,
  Sparkles,
  Square,
} from "lucide-react";
import { DestinationMarkerPin } from "@/components/map/destination-marker";
import { MAP_CATEGORIES, MapSidebar } from "@/components/map/map-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Map,
  MapControls,
  MapMarker,
  MapPopup,
  MapRoute,
  MarkerContent,
  MarkerLabel,
  RouteProgress,
  type MapRef,
} from "@/components/ui/map";
import { ZAMBOANGA_DESTINATIONS } from "@/data/destinations";
import { ZAMBOANGA_RESTAURANTS } from "@/data/restaurants";
import { filterDestinationsForExplore } from "@/lib/destination-filter";
import { cn, formatPHP } from "@/lib/utils";
import type { TourismEntry } from "@/types/destination";
import type { ItineraryItem } from "@/types/recommendation";

// Approximate center of Zamboanga City: Lat 6.9214, Lng 122.0790
const ZAMBOANGA_CENTER: [number, number] = [122.079, 6.9214];

interface TourismMapProps {
  initialHighlightId?: string | null;
  compactHeight?: boolean;
  itineraryStops?: ItineraryItem[];
}

export function TourismMap({
  initialHighlightId = null,
  compactHeight = false,
  itineraryStops = [],
}: TourismMapProps) {
  const allMapEntries = useMemo(
    () => [...ZAMBOANGA_DESTINATIONS, ...ZAMBOANGA_RESTAURANTS],
    [],
  );

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialHighlightId,
  );
  const [detailEntry, setDetailEntry] = useState<TourismEntry | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [routeProgress, setRouteProgress] = useState(1);
  const [isPlayingRoute, setIsPlayingRoute] = useState(false);

  const mapRef = useRef<MapRef | null>(null);

  const stopLookup = useMemo(() => {
    const map = new globalThis.Map<string, number>();
    itineraryStops.forEach((stop, idx) => {
      if (!map.has(stop.destinationId)) {
        map.set(stop.destinationId, idx + 1);
      }
    });
    return map;
  }, [itineraryStops]);

  const validRouteStops = useMemo(() => {
    return itineraryStops.filter(
      (s): s is ItineraryItem & { latitude: number; longitude: number } =>
        typeof s.latitude === "number" && typeof s.longitude === "number",
    );
  }, [itineraryStops]);

  const routeCoordinates = useMemo<[number, number][]>(
    () => validRouteStops.map((s) => [s.longitude, s.latitude]),
    [validRouteStops],
  );

  useEffect(() => {
    if (!isPlayingRoute || validRouteStops.length < 2) return;

    let step = 0;
    const flyToStop = (idx: number) => {
      const stop = validRouteStops[idx];
      if (!stop) return;
      setSelectedId(stop.destinationId);
      setRouteProgress((idx + 1) / validRouteStops.length);
      mapRef.current?.flyTo({
        center: [stop.longitude, stop.latitude],
        zoom: 13.2,
        duration: 950,
      });
    };

    flyToStop(0);
    const interval = window.setInterval(() => {
      step += 1;
      if (step >= validRouteStops.length) {
        setIsPlayingRoute(false);
        setRouteProgress(1);
        window.clearInterval(interval);
        return;
      }
      flyToStop(step);
    }, 1800);

    return () => window.clearInterval(interval);
  }, [isPlayingRoute, validRouteStops]);

  const filteredEntries = useMemo(
    () => filterDestinationsForExplore(allMapEntries, search, category),
    [allMapEntries, search, category],
  );

  const selectedEntry = useMemo(
    () => allMapEntries.find((e) => e.id === selectedId) ?? null,
    [allMapEntries, selectedId],
  );

  const focusDestination = (entry: TourismEntry) => {
    setSelectedId(entry.id);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [entry.longitude, entry.latitude],
        zoom: 13.5,
        duration: 850,
      });
    }
  };

  const fitAllFiltered = () => {
    if (!mapRef.current || filteredEntries.length === 0) return;
    if (filteredEntries.length === 1) {
      focusDestination(filteredEntries[0]);
      return;
    }

    let minLng = Infinity;
    let maxLng = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;

    for (const item of filteredEntries) {
      minLng = Math.min(minLng, item.longitude);
      maxLng = Math.max(maxLng, item.longitude);
      minLat = Math.min(minLat, item.latitude);
      maxLat = Math.max(maxLat, item.latitude);
    }

    mapRef.current.fitBounds(
      [
        [minLng, minLat],
        [maxLng, maxLat],
      ],
      { padding: 56, maxZoom: 13.5, duration: 700 },
    );
  };

  useEffect(() => {
    if (!initialHighlightId) return;
    const match = allMapEntries.find((e) => e.id === initialHighlightId);
    if (match) {
      const timer = window.setTimeout(() => {
        setSelectedId(match.id);
        mapRef.current?.flyTo({
          center: [match.longitude, match.latitude],
          zoom: 13.5,
          duration: 850,
        });
      }, 450);
      return () => window.clearTimeout(timer);
    }
  }, [initialHighlightId, allMapEntries]);

  return (
    <div className="space-y-3">
      {/* Mobile top search & category filter chips */}
      <div className="space-y-2.5 lg:hidden">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Zamboanga spots..."
              aria-label="Search destinations on mobile map"
              className="h-10 bg-white pl-9"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={fitAllFiltered}
            aria-label="Fit all destinations on map"
            className="h-10 w-10 shrink-0 bg-white"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {MAP_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-crabby-red bg-crabby-red text-white"
                    : "border-border bg-white text-crabby-black",
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive Map + Sidebar Layout */}
      <div
        className={cn(
          "grid gap-4 lg:grid-cols-12",
          compactHeight
            ? "lg:h-[580px]"
            : "lg:h-[calc(100vh-13rem)] lg:min-h-[580px]",
        )}
      >
        {/* Desktop Left Sidebar */}
        <div className="hidden h-full min-h-0 lg:col-span-4 lg:block">
          <MapSidebar
            entries={filteredEntries}
            search={search}
            onSearchChange={setSearch}
            category={category}
            onCategoryChange={setCategory}
            selectedId={selectedId}
            onSelect={focusDestination}
            onViewDetails={(entry) => setDetailEntry(entry)}
          />
        </div>

        {/* Map Panel */}
        <div
          className={cn(
            "relative overflow-hidden rounded-2xl border border-border bg-muted shadow-sm lg:col-span-8",
            compactHeight ? "h-[460px] lg:h-full" : "h-[64vh] min-h-[420px] lg:h-full",
          )}
        >
          <Map
            ref={mapRef}
            center={ZAMBOANGA_CENTER}
            zoom={11.2}
            theme="light"
            className="h-full w-full"
          >
            <MapControls
              position="bottom-right"
              showZoom
              showCompass
              showFullscreen
            />

            {routeCoordinates.length >= 2 && (
              <MapRoute
                id="itinerary-stop-route"
                coordinates={routeCoordinates}
                color="#E50914"
                width={3.5}
                opacity={0.3}
                dashArray={[2, 2]}
                progress={routeProgress}
              >
                <RouteProgress color="#E50914" width={4.5} opacity={0.95} />
              </MapRoute>
            )}

            {filteredEntries.map((entry) => {
              const isSelected = entry.id === selectedId;
              const stopNumber = stopLookup.get(entry.id);
              return (
                <MapMarker
                  key={entry.id}
                  longitude={entry.longitude}
                  latitude={entry.latitude}
                  onClick={(e) => {
                    e.stopPropagation();
                    focusDestination(entry);
                  }}
                >
                  <MarkerContent>
                    <DestinationMarkerPin
                      name={entry.name}
                      category={entry.category}
                      selected={isSelected}
                      stopNumber={stopNumber}
                    />
                    <MarkerLabel
                      position="bottom"
                      className={cn(
                        "rounded bg-white/90 px-1.5 py-0.5 shadow-2xs",
                        isSelected && "bg-crabby-red text-white font-bold",
                      )}
                    >
                      {stopNumber ? `Stop ${stopNumber}: ` : ""}
                      {entry.name.split(" (")[0]}
                    </MarkerLabel>
                  </MarkerContent>
                </MapMarker>
              );
            })}

            {selectedEntry && (
              <MapPopup
                longitude={selectedEntry.longitude}
                latitude={selectedEntry.latitude}
                onClose={() => setSelectedId(null)}
                closeButton
                offset={24}
                className="w-64 rounded-xl border border-border bg-white p-3.5 shadow-xl"
              >
                <div className="space-y-2 pr-4">
                  <Badge className="bg-crabby-cream text-crabby-black text-[10px]">
                    {selectedEntry.category}
                  </Badge>
                  <h4 className="text-sm font-extrabold text-crabby-black leading-snug">
                    {selectedEntry.name}
                  </h4>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {selectedEntry.shortDescription}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-xs font-bold text-crabby-green">
                      {selectedEntry.pricingUnit === "free"
                        ? "Free entry"
                        : `Est. ${formatPHP(selectedEntry.estimatedPrice)}`}
                    </span>
                    <Button
                      type="button"
                      size="xs"
                      onClick={() => setDetailEntry(selectedEntry)}
                      className="bg-crabby-red text-white hover:bg-crabby-red/90"
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </MapPopup>
            )}
          </Map>

          {/* Fit All & Coordinate Disclosure Overlay */}
          <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-start justify-between gap-2">
            <div className="pointer-events-auto hidden rounded-xl border border-border bg-white/95 px-3 py-1.5 text-[11px] font-medium text-crabby-black shadow-sm backdrop-blur-xs sm:inline-flex sm:items-center sm:gap-1.5">
              <Info className="h-3.5 w-3.5 text-crabby-red" />
              {routeCoordinates.length >= 2
                ? `Showing Stop 1 → Stop ${routeCoordinates.length} route on approximate OSM coordinates.`
                : "Markers use approximate OpenStreetMap-referenced Zamboanga coordinates."}
            </div>
            <div className="flex items-center gap-2">
              {routeCoordinates.length >= 2 && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setIsPlayingRoute((prev) => !prev)}
                  className="pointer-events-auto bg-crabby-red text-xs font-bold text-white shadow-sm hover:bg-crabby-red/90"
                >
                  {isPlayingRoute ? (
                    <>
                      <Square className="mr-1.5 h-3 w-3 fill-current" />
                      Stop Tour
                    </>
                  ) : (
                    <>
                      <Play className="mr-1.5 h-3.5 w-3.5 fill-current" />
                      <Route className="mr-1 h-3.5 w-3.5" />
                      Animate Route
                    </>
                  )}
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={fitAllFiltered}
                className="pointer-events-auto hidden bg-white/95 text-xs font-semibold shadow-sm lg:inline-flex"
              >
                <Maximize2 className="mr-1.5 h-3.5 w-3.5" />
                Fit All ({filteredEntries.length})
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Expandable Bottom Card / Sheet */}
      <div className="rounded-2xl border border-border bg-white shadow-sm lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSheetOpen((prev) => !prev)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <div>
            <p className="text-xs font-bold text-crabby-red uppercase">
              {selectedEntry ? "Selected Destination" : "Zamboanga Spots"}
            </p>
            <p className="text-sm font-bold text-crabby-black">
              {selectedEntry
                ? selectedEntry.name
                : `${filteredEntries.length} locations shown on map`}
            </p>
          </div>
          <ChevronUp
            className={cn(
              "h-5 w-5 text-muted-foreground transition-transform",
              mobileSheetOpen && "rotate-180",
            )}
          />
        </button>

        {selectedEntry && !mobileSheetOpen && (
          <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
            <p className="line-clamp-2 text-xs text-muted-foreground">
              {selectedEntry.shortDescription}
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => setDetailEntry(selectedEntry)}
              className="shrink-0 bg-crabby-red text-white"
            >
              View Details
            </Button>
          </div>
        )}

        {mobileSheetOpen && (
          <div className="max-h-72 divide-y divide-border overflow-y-auto border-t border-border">
            {filteredEntries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  focusDestination(entry);
                  setMobileSheetOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-4 py-3 text-left",
                  entry.id === selectedId && "bg-crabby-cream/60",
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-crabby-black">
                    {entry.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {entry.category} • {entry.location}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs font-bold text-crabby-green">
                  {entry.pricingUnit === "free"
                    ? "Free"
                    : formatPHP(entry.estimatedPrice)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Destination Full Details Dialog */}
      <Dialog
        open={Boolean(detailEntry)}
        onOpenChange={(open) => {
          if (!open) setDetailEntry(null);
        }}
      >
        {detailEntry && (
          <DialogContent className="max-h-[85vh] overflow-y-auto bg-white sm:max-w-lg">
            <DialogHeader>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-crabby-cream text-crabby-black">
                  {detailEntry.category}
                </Badge>
                {detailEntry.coordinatesApproximate && (
                  <Badge variant="outline" className="text-[11px]">
                    Approx. map coordinates
                  </Badge>
                )}
              </div>
              <DialogTitle className="mt-2 text-xl font-bold text-crabby-black">
                {detailEntry.name}
              </DialogTitle>
              <DialogDescription className="flex items-center gap-1.5 text-sm">
                <MapPin className="h-4 w-4 text-crabby-red" />
                {detailEntry.location}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <img
                src={detailEntry.image}
                alt={detailEntry.name}
                className="aspect-[16/9] w-full rounded-xl border border-border object-cover"
              />

              <p className="text-sm leading-relaxed text-foreground">
                {detailEntry.description}
              </p>

              <div className="rounded-xl bg-crabby-cream/50 p-3.5 text-xs space-y-1">
                <p>
                  <strong>Indicative Fee:</strong>{" "}
                  {detailEntry.pricingUnit === "free"
                    ? "Free entry"
                    : `${formatPHP(detailEntry.estimatedPrice)} (${detailEntry.pricingUnit.replace("_", " ")})`}
                </p>
                <p>
                  <strong>Coordinates:</strong> {detailEntry.latitude.toFixed(4)}
                  ° N, {detailEntry.longitude.toFixed(4)}° E (approximate)
                </p>
              </div>

              {detailEntry.tips.length > 0 && (
                <div className="space-y-1 text-xs text-muted-foreground">
                  <p className="font-bold text-crabby-black uppercase">
                    Local Tips
                  </p>
                  {detailEntry.tips.map((t) => (
                    <p key={t}>• {t}</p>
                  ))}
                </div>
              )}

              <Link
                href="/plan"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-crabby-red px-4 text-sm font-bold text-white hover:bg-crabby-red/90"
              >
                <Sparkles className="h-4 w-4" />
                Include in Trip Plan
              </Link>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
