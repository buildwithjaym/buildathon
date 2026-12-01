"use client";

import { useState } from "react";
import { Compass } from "lucide-react";
import { cn } from "@/lib/utils";

interface CrabbyMascotProps {
  size?: "xs" | "sm" | "md" | "lg" | "hero";
  className?: string;
  animate?: boolean;
  alt?: string;
}

const SIZE_CLASSES: Record<NonNullable<CrabbyMascotProps["size"]>, string> = {
  xs: "h-8 w-8",
  sm: "h-11 w-11",
  md: "h-16 w-16",
  lg: "h-28 w-28",
  hero: "h-56 w-56 sm:h-64 sm:w-64 lg:h-72 lg:w-72",
};

export function CrabbyMascot({
  size = "md",
  className,
  animate = false,
  alt = "Crabby the Zamboanga Budget Buddy explorer mascot",
}: CrabbyMascotProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const isLarge = size === "lg" || size === "hero";
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-crabby-red/40 bg-crabby-cream/80 text-center shadow-sm",
          SIZE_CLASSES[size],
          animate && "animate-crabby-float",
          className,
        )}
      >
        <div className="flex h-1/2 w-1/2 items-center justify-center rounded-full bg-crabby-red text-white shadow-sm">
          <Compass className={isLarge ? "h-10 w-10" : "h-4 w-4"} />
        </div>
        {isLarge && (
          <div className="mt-3 px-4">
            <p className="text-sm font-bold text-crabby-black">
              Crabby Official Mascot Slot
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Place asset at{" "}
              <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[10px]">
                public/images/crabby-mascot.png
              </code>
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src="/images/crabby-mascot.png"
      alt={alt}
      onError={() => setFailed(true)}
      className={cn(
        "object-contain select-none",
        SIZE_CLASSES[size],
        animate && "animate-crabby-float",
        className,
      )}
    />
  );
}
