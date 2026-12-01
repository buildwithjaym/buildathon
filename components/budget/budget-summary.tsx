"use client";

import { AlertTriangle, CheckCircle2, PiggyBank, TrendingDown } from "lucide-react";
import { ExpenseBreakdown } from "@/components/budget/expense-breakdown";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn, formatPHP } from "@/lib/utils";
import type { BudgetSummary } from "@/types/recommendation";

interface BudgetSummaryViewProps {
  summary: BudgetSummary;
}

export function BudgetSummaryView({ summary }: BudgetSummaryViewProps) {
  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-muted-foreground uppercase">
            Total Group Expenses
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-crabby-black">
            {formatPHP(summary.totalGroupExpenses)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Across {summary.travelers} traveler{summary.travelers > 1 ? "s" : ""}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-muted-foreground uppercase">
            Est. Cost Per Person
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-crabby-green">
            {formatPHP(summary.estimatedIndividualExpenses)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Includes shared splits
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-white p-4 shadow-2xs">
          <p className="text-xs font-semibold text-muted-foreground uppercase">
            Available Budget
          </p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-crabby-black">
            {formatPHP(summary.availableGroupBudget)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatPHP(summary.availablePerPersonBudget)} / person target
          </p>
        </div>

        <div
          className={cn(
            "rounded-2xl border p-4 shadow-2xs",
            summary.isOverBudget
              ? "border-red-300 bg-red-50/70"
              : "border-emerald-200 bg-emerald-50/60",
          )}
        >
          <p className="text-xs font-semibold text-muted-foreground uppercase">
            {summary.isOverBudget ? "Over Budget By" : "Remaining Buffer"}
          </p>
          <p
            className={cn(
              "mt-1 font-mono text-2xl font-extrabold",
              summary.isOverBudget ? "text-crabby-red" : "text-crabby-green",
            )}
          >
            {formatPHP(Math.abs(summary.remainingGroupBudget))}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatPHP(Math.abs(summary.remainingPerPersonBudget))} / person
          </p>
        </div>
      </div>

      {/* Utilization Bar & Status Alert */}
      <div className="rounded-2xl border border-border bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <PiggyBank className="h-5 w-5 text-crabby-red" />
            <h3 className="text-base font-extrabold text-crabby-black">
              Budget Utilization
            </h3>
          </div>
          <Badge
            className={cn(
              "font-mono text-xs font-bold",
              summary.isOverBudget
                ? "bg-crabby-red text-white"
                : "bg-crabby-green text-white",
            )}
          >
            {summary.utilizationPercent}% Used
          </Badge>
        </div>

        <Progress
          value={Math.min(100, summary.utilizationPercent)}
          className="mt-3 h-3"
        />

        <div className="mt-4 flex items-start gap-2.5 text-sm">
          {summary.isOverBudget ? (
            <>
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-crabby-red" />
              <p className="text-red-900">
                Your current itinerary exceeds your budget by{" "}
                <strong>{formatPHP(Math.abs(summary.remainingGroupBudget))}</strong>.
                Review the money-saving swaps below or remove a paid activity in
                the Itinerary tab.
              </p>
            </>
          ) : (
            <>
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-crabby-green" />
              <p className="text-crabby-black">
                Great job! Your itinerary fits within budget with{" "}
                <strong>{formatPHP(summary.remainingGroupBudget)}</strong> left for
                pasalubong, snacks, or fare changes.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Category Breakdown & Donut */}
      <ExpenseBreakdown
        categories={summary.categoryBreakdown}
        totalGroupExpenses={summary.totalGroupExpenses}
      />

      {/* Cheaper Alternatives */}
      {summary.cheaperAlternatives.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-crabby-cream/55 p-5">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-crabby-red" />
            <h3 className="text-base font-extrabold text-crabby-black">
              Crabby&apos;s Budget-Saving Swaps
            </h3>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {summary.cheaperAlternatives.map((alt) => (
              <div
                key={alt.title}
                className="rounded-xl border border-border bg-white p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-crabby-black">
                    {alt.title}
                  </p>
                  <Badge className="shrink-0 bg-crabby-green text-white font-mono text-[11px]">
                    Save ~{formatPHP(alt.potentialSavings)}
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {alt.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
