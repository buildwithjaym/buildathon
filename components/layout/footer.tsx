import Link from "next/link";
import { MapPin, ShieldAlert } from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-white print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Indicative rates notice */}
        <div className="mb-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-crabby-cream/55 px-4 py-3 text-xs text-crabby-black">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-crabby-red" />
          <p className="leading-relaxed">
            <strong>Notice:</strong> Prices and transportation estimates are
            indicative only. Please confirm current rates, schedules, and
            availability with local tourism offices and service providers.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <CrabbyMascot size="xs" />
              <div>
                <p className="text-base font-extrabold text-crabby-black">
                  CRABBY
                </p>
                <p className="text-xs font-medium text-crabby-green">
                  Explore More. Spend Smarter.
                </p>
              </div>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              The Zamboanga Budget Buddy helps tourists, students, families, and
              barkadas discover Zamboanga City while staying within budget.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold tracking-wider text-crabby-black uppercase">
              Navigation
            </p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-crabby-red">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/destinations" className="hover:text-crabby-red">
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-crabby-red">
                  Interactive Map
                </Link>
              </li>
              <li>
                <Link href="/plan" className="hover:text-crabby-red">
                  Smart Trip Planner
                </Link>
              </li>
              <li>
                <Link href="/results" className="hover:text-crabby-red">
                  Trip Results Dashboard
                </Link>
              </li>
              <li>
                <Link href="/salita" className="hover:text-crabby-red">
                  Chavacano Translator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold tracking-wider text-crabby-black uppercase">
              Location & Buildathon
            </p>
            <div className="mt-3 space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-1.5 text-crabby-black font-medium">
                <MapPin className="h-4 w-4 text-crabby-red" />
                Zamboanga City, Philippines
              </p>
              <p>
                Built for the <strong>Zamboanga 2026 Buildathon</strong>.
              </p>
              <p className="text-xs">
                Public tourism MVP • No login required • Deterministic local
                recommendations.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          © 2026 CRABBY — The Zamboanga Budget Buddy. Explore More. Spend
          Smarter.
        </div>
      </div>
    </footer>
  );
}
