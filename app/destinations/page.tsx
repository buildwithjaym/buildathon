import { Compass } from "lucide-react";
import { CrabbyAssistant } from "@/components/brand/crabby-assistant";
import { DestinationGrid } from "@/components/destinations/destination-grid";
import { Badge } from "@/components/ui/badge";
import { ZAMBOANGA_DESTINATIONS } from "@/data/destinations";
import { ZAMBOANGA_RESTAURANTS } from "@/data/restaurants";

export default function DestinationsPage() {
  const exploreEntries = [...ZAMBOANGA_DESTINATIONS, ...ZAMBOANGA_RESTAURANTS];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3">
        <Badge className="w-fit bg-crabby-cream text-crabby-black">
          <Compass className="mr-1 h-3.5 w-3.5 text-crabby-red" />
          Zamboanga Directory
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-crabby-black sm:text-4xl">
          Explore Zamboanga Destinations & Eats
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Browse Zamboanga City&apos;s islands, waterfalls, heritage forts, and
          beloved local food stops with indicative pricing and local tips.
        </p>
      </div>

      <DestinationGrid entries={exploreEntries} />
      <CrabbyAssistant />
    </div>
  );
}
