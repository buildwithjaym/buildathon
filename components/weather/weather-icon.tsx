"use client";

import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Sun,
} from "lucide-react";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";
import type { WeatherKind } from "@/lib/weather";

interface WeatherIconProps {
  kind: WeatherKind;
  className?: string;
  animated?: boolean;
  strokeWidth?: number;
}

const ICONS: Record<WeatherKind, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  clear: Sun,
  "partly-cloudy": CloudSun,
  cloudy: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  "heavy-rain": CloudRain,
  storm: CloudLightning,
  unknown: CloudSun,
};

const ANIMATION_CLASS: Partial<Record<WeatherKind, string>> = {
  clear: "animate-weather-sun",
  "partly-cloudy": "animate-weather-cloud",
  cloudy: "animate-weather-cloud",
  fog: "animate-weather-cloud",
  drizzle: "animate-weather-cloud",
  rain: "animate-weather-cloud",
  "heavy-rain": "animate-weather-cloud",
  storm: "animate-weather-bolt",
};

const RAIN_KINDS = new Set<WeatherKind>([
  "drizzle",
  "rain",
  "heavy-rain",
  "storm",
]);

export function WeatherIcon({
  kind,
  className,
  animated = false,
  strokeWidth = 2,
}: WeatherIconProps) {
  const Icon = ICONS[kind] ?? CloudSun;
  const showRain = animated && RAIN_KINDS.has(kind);

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        className,
      )}
      aria-hidden="true"
    >
      <Icon
        className={cn(
          "h-full w-full",
          animated ? ANIMATION_CLASS[kind] : undefined,
        )}
        strokeWidth={strokeWidth}
      />
      {showRain && (
        <span className="pointer-events-none absolute inset-x-[16%] bottom-0 flex justify-between">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={cn(
                "animate-weather-rain h-1.5 w-[2px] rounded-full",
                kind === "storm" ? "bg-amber-500" : "bg-sky-500",
              )}
              style={{ animationDelay: `${index * 160}ms` }}
            />
          ))}
        </span>
      )}
    </span>
  );
}
