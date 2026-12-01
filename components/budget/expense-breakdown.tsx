"use client";

import { useMemo } from "react";
import { formatPHP } from "@/lib/utils";
import type {
  ExpenseCategoryBreakdown,
  ExpenseCategoryKey,
} from "@/types/recommendation";

interface ExpenseBreakdownProps {
  categories: ExpenseCategoryBreakdown[];
  totalGroupExpenses: number;
}

const CATEGORY_COLORS: Record<ExpenseCategoryKey, string> = {
  transportation: "#789B54",
  boat_rentals: "#E50914",
  entrance_fees: "#F5C451",
  food: "#171717",
  accommodation: "#5B7A3B",
  activities: "#DC6B2F",
};

export function ExpenseBreakdown({
  categories,
  totalGroupExpenses,
}: ExpenseBreakdownProps) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    const nonZero = categories.filter((c) => c.groupAmount > 0);
    return nonZero.reduce<
      Array<{
        key: ExpenseCategoryKey;
        strokeDasharray: string;
        strokeDashoffset: number;
        endOffset: number;
      }>
    >((acc, cat) => {
      const prevOffset = acc.length > 0 ? acc[acc.length - 1].endOffset : 0;
      const fraction =
        totalGroupExpenses > 0 ? cat.groupAmount / totalGroupExpenses : 0;
      const dashLength = fraction * circumference;
      acc.push({
        key: cat.key,
        strokeDasharray: `${dashLength} ${circumference - dashLength}`,
        strokeDashoffset: -prevOffset,
        endOffset: prevOffset + dashLength,
      });
      return acc;
    }, []);
  }, [categories, totalGroupExpenses, circumference]);

  return (
    <div className="grid gap-6 rounded-2xl border border-border bg-white p-5 shadow-xs lg:grid-cols-12">
      {/* Donut chart */}
      <div className="flex flex-col items-center justify-center lg:col-span-5">
        <div className="relative flex h-44 w-44 items-center justify-center">
          <svg
            viewBox="0 0 140 140"
            className="h-full w-full -rotate-90"
            aria-label="Expense breakdown donut chart"
          >
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#F3EFE0"
              strokeWidth="18"
            />
            {segments.map((seg) => (
              <circle
                key={seg.key}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={CATEGORY_COLORS[seg.key]}
                strokeWidth="18"
                strokeDasharray={seg.strokeDasharray}
                strokeDashoffset={seg.strokeDashoffset}
                className="transition-all duration-500"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase">
              Est. Total
            </span>
            <span className="font-mono text-lg font-extrabold text-crabby-black">
              {formatPHP(totalGroupExpenses)}
            </span>
          </div>
        </div>
      </div>

      {/* Category Progress Bars */}
      <div className="space-y-3.5 lg:col-span-7">
        <h3 className="text-sm font-extrabold tracking-wide text-crabby-black uppercase">
          Category Breakdown
        </h3>
        {categories.map((cat) => (
          <div key={cat.key} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CATEGORY_COLORS[cat.key] }}
                />
                <span className="font-semibold text-crabby-black">
                  {cat.label}
                </span>
              </div>
              <div className="font-mono text-right">
                <span className="font-bold text-crabby-black">
                  {formatPHP(cat.groupAmount)}
                </span>
                <span className="ml-1.5 text-muted-foreground">
                  ({cat.percentage}% • {formatPHP(cat.perPersonAmount)}/pax)
                </span>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, cat.percentage)}%`,
                  backgroundColor: CATEGORY_COLORS[cat.key],
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
