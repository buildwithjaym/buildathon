"use client";

import { useEffect, useState } from "react";
import { MapPin, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimatedCrabbySvgProps {
  className?: string;
}

/**
 * Articulated vector Crabby mascot matching the official explorer crab design:
 * waving left pincer, scuttling legs, blinking eyes, Yakan bandana, explorer hat,
 * sage backpack, and phone with pulsing map pin.
 */
export function AnimatedCrabbySvg({ className }: AnimatedCrabbySvgProps) {
  return (
    <div className={cn("animate-crab-scuttle relative select-none", className)}>
      {/* Ground shadow beneath scuttling crab */}
      <div
        aria-hidden="true"
        className="mx-auto mt-1 h-4 w-36 rounded-full bg-crabby-black/10 blur-xs"
        style={{ position: "absolute", bottom: "6px", left: "50%", transform: "translateX(-50%)" }}
      />

      <svg
        viewBox="0 0 260 230"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Animated Crabby explorer mascot waving"
        className="relative z-10 h-full w-full drop-shadow-sm"
      >
        <g className="animate-crab-body-bob">
          {/* Backpack & Sleeping Roll behind body (right shoulder) */}
          <g>
            {/* Sleeping mat roll */}
            <rect
              x="156"
              y="62"
              width="52"
              height="34"
              rx="15"
              fill="#789B54"
              stroke="#121212"
              strokeWidth="4.5"
            />
            <ellipse
              cx="197"
              cy="79"
              rx="10"
              ry="14"
              fill="#8EB368"
              stroke="#121212"
              strokeWidth="4"
            />
            <ellipse
              cx="197"
              cy="79"
              rx="4.5"
              ry="6.5"
              fill="#121212"
            />
            {/* Backpack body */}
            <path
              d="M174 96C192 96 202 108 202 126C202 142 192 150 176 150H162V96H174Z"
              fill="#789B54"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M178 112H196"
              stroke="#121212"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {/* Left 3 Crab Legs (alternating scuttle) */}
          <g className="animate-crab-leg-a">
            <path
              d="M84 148C66 152 54 162 49 175C58 171 67 165 86 158"
              fill="#D90B14"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M96 157C78 164 68 176 66 189C74 184 84 176 100 166"
              fill="#D90B14"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g className="animate-crab-leg-b">
            <path
              d="M108 163C95 173 89 185 90 197C97 190 105 180 116 170"
              fill="#D90B14"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Right 3 Crab Legs */}
          <g className="animate-crab-leg-b">
            <path
              d="M180 148C198 152 210 162 215 175C206 171 197 165 178 158"
              fill="#D90B14"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M168 157C186 164 196 176 198 189C190 184 180 176 164 166"
              fill="#D90B14"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
          <g className="animate-crab-leg-a">
            <path
              d="M156 163C169 173 175 185 174 197C167 190 159 180 148 170"
              fill="#D90B14"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Waving Left Arm & Big Claw */}
          <g className="animate-crab-claw-wave">
            <path
              d="M84 128C68 124 58 115 53 102"
              stroke="#121212"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M84 128C68 124 58 115 53 102"
              stroke="#E50914"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* Pincer Claw */}
            <path
              d="M48 106C31 99 24 81 30 62C34 50 43 43 49 41C47 52 50 63 58 68C58 58 63 51 69 47C76 58 78 76 70 92C65 102 56 108 48 106Z"
              fill="#E50914"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
          </g>

          {/* Main Crab Shell / Body */}
          <ellipse
            cx="132"
            cy="127"
            rx="58"
            ry="46"
            fill="#E50914"
            stroke="#121212"
            strokeWidth="4.8"
          />

          {/* Yakan Geometric Bandana Scarf */}
          <g>
            <path
              d="M84 134C108 145 156 145 180 134L132 172L84 134Z"
              fill="#789B54"
              stroke="#121212"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            {/* Cream & Red Vinta/Yakan geometric accent */}
            <path
              d="M112 146L132 162L152 146L132 138L112 146Z"
              fill="#FFF0C2"
            />
            <path
              d="M123 146L132 154L141 146L132 140L123 146Z"
              fill="#E50914"
            />
            <circle cx="99" cy="141" r="2.6" fill="#FFF0C2" />
            <circle cx="165" cy="141" r="2.6" fill="#FFF0C2" />
          </g>

          {/* Cute Face: Blinking Eyes + Smile */}
          <g className="animate-crab-blink">
            <circle cx="111" cy="112" r="7.5" fill="#121212" />
            <circle cx="108.5" cy="109.5" r="2.6" fill="#FFFFFF" />
            <circle cx="153" cy="112" r="7.5" fill="#121212" />
            <circle cx="150.5" cy="109.5" r="2.6" fill="#FFFFFF" />
          </g>
          <path
            d="M124 123C127 128 137 128 140 123"
            stroke="#121212"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Explorer Pith Helmet */}
          <g>
            {/* Hat Dome */}
            <path
              d="M90 82C90 58 109 42 132 42C155 42 174 58 174 82H90Z"
              fill="#FFF0C2"
              stroke="#121212"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            {/* Top Button */}
            <circle
              cx="132"
              cy="39"
              r="5"
              fill="#FFF0C2"
              stroke="#121212"
              strokeWidth="3.8"
            />
            {/* Vertical Rib Lines */}
            <path
              d="M132 43V74M114 48C108 57 106 67 106 75M150 48C156 57 158 67 158 75"
              stroke="#D8C287"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Hat Band */}
            <path
              d="M90 76H174"
              stroke="#121212"
              strokeWidth="7"
              strokeLinecap="round"
            />
            {/* Hat Brim */}
            <path
              d="M74 85C96 74 168 74 190 85C194 87 192 92 186 92C162 84 102 84 78 92C72 92 70 87 74 85Z"
              fill="#FFF0C2"
              stroke="#121212"
              strokeWidth="4.3"
              strokeLinejoin="round"
            />
          </g>

          {/* Right Arm + Map Phone + Right Claw */}
          <g>
            <path
              d="M180 125C194 128 200 138 197 148"
              stroke="#121212"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M180 125C194 128 200 138 197 148"
              stroke="#E50914"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            {/* Green Map Phone */}
            <g transform="rotate(-14 166 168)">
              <rect
                x="148"
                y="142"
                width="36"
                height="50"
                rx="8"
                fill="#789B54"
                stroke="#121212"
                strokeWidth="4.2"
              />
              {/* Pulsing Map Pin on screen */}
              <path
                d="M166 153C161 153 157 157 157 162C157 168.5 166 177 166 177C166 177 175 168.5 175 162C175 157 171 153 166 153Z"
                fill="#E50914"
                stroke="#121212"
                strokeWidth="2.4"
              />
              <circle cx="166" cy="162" r="3" fill="#FFF0C2" />
            </g>
            {/* Holding Claw */}
            <path
              d="M198 148C194 162 180 168 168 163C173 155 182 150 187 144C193 143 197 145 198 148Z"
              fill="#E50914"
              stroke="#121212"
              strokeWidth="4.2"
              strokeLinejoin="round"
            />
          </g>
        </g>
      </svg>
    </div>
  );
}

const LOADING_MESSAGES = [
  "Packing explorer hat & map...",
  "Checking Zamboanga boat & jeepney fares...",
  "¡Bienvenidos! Ready to explore!",
];

export function CrabbyPreloader() {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const totalMs = prefersReduced ? 600 : 1750;
    const started = performance.now();

    const frame = window.setInterval(() => {
      const elapsed = performance.now() - started;
      const ratio = Math.min(1, elapsed / totalMs);
      // Ease-out curve so progress climbs smoothly to 100%
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(Math.round(14 + eased * 86));

      if (ratio >= 1) {
        window.clearInterval(frame);
        setExiting(true);
      }
    }, 35);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, totalMs + 420);

    return () => {
      window.clearInterval(frame);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  const messageIdx = progress < 45 ? 0 : progress < 88 ? 1 : 2;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading CRABBY Zamboanga Budget Buddy"
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-crabby-cream via-[#FFFDF7] to-crabby-cream/65 px-6 transition-all duration-400 ease-out print:hidden",
        exiting ? "pointer-events-none scale-[1.03] opacity-0" : "opacity-100",
      )}
    >
      {/* Top Vinta brand stripe */}
      <div className="vinta-stripe fixed inset-x-0 top-0 h-1.5" aria-hidden="true" />

      {/* Skip button */}
      <button
        type="button"
        onClick={() => {
          setExiting(true);
          window.setTimeout(() => setVisible(false), 260);
        }}
        className="fixed top-5 right-5 rounded-full border border-border bg-white/85 px-3.5 py-1.5 text-xs font-bold text-crabby-black shadow-xs backdrop-blur-xs transition-colors hover:border-crabby-red hover:text-crabby-red"
      >
        Skip →
      </button>

      {/* Soft glowing backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full bg-crabby-red/10 blur-3xl"
      />

      <div className="relative flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative">
          <Sparkles
            aria-hidden="true"
            className="animate-sparkle-twinkle absolute top-2 left-2 h-5 w-5 text-crabby-red/70"
          />
          <Sparkles
            aria-hidden="true"
            className="animate-sparkle-twinkle absolute right-2 bottom-6 h-4 w-4 text-crabby-green"
            style={{ animationDelay: "700ms" }}
          />
          <AnimatedCrabbySvg className="h-44 w-52 sm:h-48 sm:w-56" />
        </div>

        <div className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-crabby-red/20 bg-white px-3 py-1 text-[11px] font-bold text-crabby-red shadow-2xs">
          <MapPin className="h-3 w-3" />
          Zamboanga City, Philippines
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-crabby-black sm:text-4xl">
          CRABBY
        </h1>
        <p className="text-xs font-bold tracking-wide text-crabby-green uppercase">
          The Zamboanga Budget Buddy
        </p>

        {/* Progress Bar */}
        <div className="mt-6 w-full max-w-[260px] space-y-2">
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-border bg-white shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-crabby-red via-crabby-red to-crabby-green transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
            <span>{LOADING_MESSAGES[messageIdx]}</span>
            <span className="font-mono font-bold text-crabby-red">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
