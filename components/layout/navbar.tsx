"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, MapPin, Menu, Sparkles } from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/destinations", label: "Explore Destinations", icon: Compass },
  { href: "/map", label: "Interactive Map", icon: MapPin },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur-md">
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
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-crabby-cream text-crabby-black font-semibold"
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

        {/* Mobile navigation */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/plan"
            className="inline-flex h-8 items-center justify-center rounded-lg bg-crabby-red px-3 text-xs font-semibold text-white shadow-sm"
          >
            Plan Trip
          </Link>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] bg-white p-0">
              <SheetHeader className="border-b border-border bg-crabby-cream/40 px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-2.5 text-base font-extrabold text-crabby-black">
                  <CrabbyMascot size="xs" />
                  CRABBY Menu
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-4" aria-label="Mobile menu">
                {NAV_ITEMS.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                        active
                          ? "bg-crabby-cream font-semibold text-crabby-black"
                          : "text-foreground/80 hover:bg-muted",
                      )}
                    >
                      <item.icon className="h-4 w-4 text-crabby-red" />
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href="/plan"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-crabby-red px-4 py-3 text-sm font-semibold text-white shadow-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  Plan My Trip
                </Link>
                <Link
                  href="/results"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-foreground/80 hover:bg-muted"
                >
                  Saved Trip Dashboard
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
