import { Sparkles } from "lucide-react";
import { CrabbyAssistant } from "@/components/brand/crabby-assistant";
import { TripPlanner } from "@/components/planner/trip-planner";
import { Badge } from "@/components/ui/badge";

export default function PlanPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 space-y-2">
        <Badge className="bg-crabby-cream text-crabby-black">
          <Sparkles className="mr-1 h-3.5 w-3.5 text-crabby-red" />
          Smart Trip Planner
        </Badge>
        <h1 className="text-3xl font-extrabold tracking-tight text-crabby-black sm:text-4xl">
          Plan Your Zamboanga City Trip
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Choose your group size, budget in Philippine Pesos, travel interests,
          and food preferences. Crabby generates a realistic plan in seconds.
        </p>
      </div>

      <TripPlanner />
      <CrabbyAssistant />
    </div>
  );
}
