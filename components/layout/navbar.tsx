"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookmarkCheck,
  Compass,
  Home,
  MapPin,
  Sparkles,
} from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/destinations", label: "Explore Destinations", icon: Compass },
  { href: "/map", label: "Interactive Map", icon: MapPin },
];

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home, matchPrefix: false },
  { href: "/destinations", label: "Explore", icon: Compass, matchPrefix: true },
  { href: "/map", label: "Map", icon: MapPin, matchPrefix: true },
  { href: "/plan", label: "Plan Trip", icon: Sparkles, matchPrefix: true },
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
      <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-md">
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

      {/* iPhone-style bottom tab bar */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-white/90 shadow-[0_-6px_24px_rgba(0,0,0,0.06)] backdrop-blur-xl md:hidden"
        style={{ paddingBottom: "max(0.45rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 px-1.5 pt-1.5">
          {MOBILE_TABS.map((tab) => {
            const active = isRouteActive(pathname, tab.href, tab.matchPrefix);
            const Icon = tab.icon;

            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center rounded-2xl py-1 transition-all duration-150 active:scale-95",
                  active
                    ? "text-crabby-red"
                    : "text-foreground/60 hover:text-crabby-black",
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-11 items-center justify-center rounded-full transition-colors",
                    active ? "bg-crabby-cream" : "bg-transparent",
                  )}
                >
                  <Icon
                    className="h-[18px] w-[18px]"
                    strokeWidth={active ? 2.3 : 1.85}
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