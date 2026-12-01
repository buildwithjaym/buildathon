"use client";

import { useMemo, useState } from "react";
import { Anchor, Bus, Info, Minus, Plus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAllTransportCalculations } from "@/lib/transportation-calculator";
import { formatPHP } from "@/lib/utils";

interface TransportCalculatorPanelProps {
  initialTravelers: number;
}

export function TransportCalculatorPanel({
  initialTravelers,
}: TransportCalculatorPanelProps) {
  const [groupSize, setGroupSize] = useState(Math.max(1, initialTravelers));

  const calculations = useMemo(
    () => getAllTransportCalculations(groupSize),
    [groupSize],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge className="bg-crabby-cream text-crabby-black">
            Shared Expense Simulator
          </Badge>
          <h3 className="mt-1.5 text-lg font-extrabold text-crabby-black">
            Zamboanga Transportation Cost Calculator
          </h3>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Compare per-person fares versus shared vehicle/boat rates (
            <em>pakyaw</em>) based on your group size.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start rounded-xl border border-border bg-muted/30 px-3.5 py-2 sm:self-auto">
          <Users className="h-4 w-4 text-crabby-red" />
          <span className="text-xs font-semibold text-crabby-black">
            Travelers:
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            onClick={() => setGroupSize((g) => Math.max(1, g - 1))}
            aria-label="Decrease calculator travelers"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-7 text-center font-mono text-base font-extrabold text-crabby-black">
            {groupSize}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-xs"
            onClick={() => setGroupSize((g) => Math.min(30, g + 1))}
            aria-label="Increase calculator travelers"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Pakyaw explainer banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-crabby-green/30 bg-crabby-green/10 p-4 text-xs text-crabby-black sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-crabby-green" />
        <p className="leading-relaxed">
          <strong>What is &ldquo;Pakyaw&rdquo;?</strong> In Zamboanga City,{" "}
          <em>pakyaw</em> means chartering an entire tricycle, habal-habal, or
          boat for your group rather than paying per seat. Crabby calculates{" "}
          <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">
            Ceiling(travelers ÷ capacity)
          </code>{" "}
          so groups never assume one vehicle or boat fits everyone.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {calculations.map((calc) => {
          const isBoat = calc.option.mode === "boat";
          return (
            <div
              key={calc.option.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-white p-5 shadow-2xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-crabby-cream text-crabby-red">
                      {isBoat ? (
                        <Anchor className="h-4 w-4" />
                      ) : (
                        <Bus className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <h4 className="text-sm font-extrabold text-crabby-black">
                        {calc.option.name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        Pricing: {calc.option.pricingModel.replace("_", " ")} •
                        Capacity: {calc.option.capacity} pax
                      </p>
                    </div>
                  </div>
                  {calc.option.supportsPakyaw && (
                    <Badge className="bg-crabby-cream text-crabby-black text-[10px]">
                      Pakyaw
                    </Badge>
                  )}
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {calc.option.description}
                </p>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-muted/40 p-3 text-center">
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                      Units Needed
                    </p>
                    <p className="font-mono text-sm font-extrabold text-crabby-black">
                      {calc.option.pricingModel === "per_person"
                        ? "Per Seat"
                        : `${calc.unitsNeeded} ${
                            isBoat ? "boat" : "unit"
                          }${calc.unitsNeeded > 1 ? "s" : ""}`}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                      Group Est.
                    </p>
                    <p className="font-mono text-sm font-extrabold text-crabby-red">
                      {formatPHP(calc.groupCostTypical)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                      Per Person
                    </p>
                    <p className="font-mono text-sm font-extrabold text-crabby-green">
                      {formatPHP(calc.perPersonTypical)}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-crabby-black font-medium">
                  {calc.explanation}
                </p>

                {calc.option.pakyawExplanation && (
                  <p className="rounded-lg bg-crabby-cream/45 p-2.5 text-[11px] leading-relaxed text-crabby-black">
                    {calc.option.pakyawExplanation}
                  </p>
                )}
              </div>

              <p className="mt-3 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                Indicative range: {formatPHP(calc.groupCostMin)}–
                {formatPHP(calc.groupCostMax)} group. Confirm locally before
                riding.
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
