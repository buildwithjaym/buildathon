"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookmarkCheck,
  Compass,
  Home,
  Languages,
  MapPin,
  Sparkles,
} from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/destinations", label: "Explore Destinations", icon: Compass },
  { href: "/map", label: "Interactive Map", icon: MapPin },
  { href: "/salita", label: "Chavacano", icon: Languages },
];

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home, matchPrefix: false },
  { href: "/destinations", label: "Explore", icon: Compass, matchPrefix: true },
  { href: "/map", label: "Map", icon: MapPin, matchPrefix: true },
  { href: "/plan", label: "Plan", icon: Sparkles, matchPrefix: true },
  { href: "/salita", label: "Salita", icon: Languages, matchPrefix: true },
  { href: "/results", label: "Saved", icon: BookmarkCheck, matchPrefix: true },
];

function isRouteActive(
  pathname: string | null,
  href: string,
  matchPrefix = false,
) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || (matchPrefix && pathname.startsWith(`${href}/`));
}

export function Navbar() {
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-md print:hidden">
        {/* Subtle Vinta-inspired brand stripe */}
        <div className="vinta-stripe h-1 w-full" aria-hidden="true" />

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crabby-red"
          >
            <CrabbyMascot size="xs" className="shrink-0" />
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-crabby-black">
                CRABBY
              </span>
              <span className="block text-[11px] font-medium text-crabby-green">
                Zamboanga Budget Buddy
              </span>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(pathname, item.href, true);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-crabby-cream font-semibold text-crabby-black"
                      : "text-foreground/75 hover:bg-muted hover:text-crabby-black",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}

            <Link
              href="/plan"
              className="ml-2 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-crabby-red px-4 text-sm font-semibold text-white shadow-sm transition-all hover:bg-crabby-red/90 active:translate-y-px"
            >
              <Sparkles className="h-4 w-4" />
              Plan My Trip
            </Link>
          </nav>
        </div>
      </header>

      {/* Floating glass pill mobile bottom navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pt-2 md:hidden print:hidden"
        style={{ paddingBottom: "max(0.6rem, env(safe-area-inset-bottom))" }}
      >
        <div className="pointer-events-auto mx-auto grid max-w-md grid-cols-6 rounded-[28px] border border-white/70 bg-white/75 px-1.5 py-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-black/5 backdrop-blur-2xl backdrop-saturate-150">
          {MOBILE_TABS.map((tab) => {
            const active = isRouteActive(pathname, tab.href, tab.matchPrefix);
            const Icon = tab.icon;

            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center rounded-[20px] py-1.5 transition-all duration-150 active:scale-95",
                  active
                    ? "text-crabby-red"
                    : "text-crabby-black/65 hover:text-crabby-black",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-10 items-center justify-center rounded-full transition-all",
                    active
                      ? "bg-white/90 shadow-[0_2px_8px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,1)]"
                      : "bg-transparent",
                  )}
                >
                  <Icon
                    className="h-[18px] w-[18px]"
                    strokeWidth={active ? 2.35 : 1.85}
                  />
                </span>
                <span
                  className={cn(
                    "mt-0.5 truncate text-[10px] leading-tight tracking-tight",
                    active ? "font-bold" : "font-medium",
                  )}
                >
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}