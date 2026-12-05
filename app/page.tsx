import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Languages,
  MapPin,
  Mic,
  PiggyBank,
  Route,
  Sparkles,
  Users,
  WifiOff,
} from "lucide-react";
import { CrabbyAssistant } from "@/components/brand/crabby-assistant";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { DestinationCard } from "@/components/destinations/destination-card";
import { Badge } from "@/components/ui/badge";
import { ZAMBOANGA_DESTINATIONS } from "@/data/destinations";
import { CHAVACANO_PHRASES } from "@/lib/chavacano";

const FEATURED_IDS = [
  "sta-cruz-island",
  "once-islas",
  "merloquet-falls",
  "fort-pilar",
  "pasonanca-park",
  "yakan-village",
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Tell Crabby about your trip",
    description:
      "Pick your trip duration (1–4 days), traveler count, budget in PHP, interests, and any food allergies.",
    icon: Users,
  },
  {
    step: "02",
    title: "Discover your personalized recommendations",
    description:
      "Crabby scores attractions, local eats, and shared transport options using transparent rule-based logic.",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Explore Zamboanga and stay within budget",
    description:
      "Inspect spots on the interactive map, customize your day-by-day itinerary, and track every peso spent.",
    icon: PiggyBank,
  },
];

export default function HomePage() {
  const featuredDestinations = FEATURED_IDS.map((id) =>
    ZAMBOANGA_DESTINATIONS.find((d) => d.id === id),
  ).filter((d): d is NonNullable<typeof d> => Boolean(d));

  return (
    <div className="relative overflow-x-clip">
      {/* HERO SECTION */}
      <section className="relative border-b border-border bg-gradient-to-b from-crabby-cream/55 via-background to-background">
        {/* Subtle sea & Vinta-inspired decorative shapes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-crabby-cream/70 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-48 w-64 rounded-full bg-crabby-green/10 blur-3xl"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-crabby-green/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-crabby-black shadow-xs">
              <MapPin className="h-3.5 w-3.5 text-crabby-red" />
              Zamboanga City, Philippines • Public Tourism MVP
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-crabby-black sm:text-5xl lg:text-6xl">
              Explore Zamboanga.{" "}
              <span className="text-crabby-red">Spend Smarter.</span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover local destinations, plan affordable adventures, and make
              every peso count with Crabby, your friendly Zamboanga travel
              buddy.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/plan"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-crabby-red px-6 text-base font-bold text-white shadow-md transition-all hover:bg-crabby-red/90 hover:shadow-lg active:translate-y-px"
              >
                <Sparkles className="h-5 w-5" />
                Plan My Trip
              </Link>
              <Link
                href="/destinations"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-crabby-black/15 bg-white px-6 text-base font-semibold text-crabby-black shadow-xs transition-colors hover:border-crabby-green hover:bg-crabby-cream/40"
              >
                <Compass className="h-5 w-5 text-crabby-green" />
                Explore Destinations
              </Link>
              <Link
                href="/map"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-crabby-black hover:bg-crabby-cream/50"
              >
                <Route className="h-4 w-4 text-crabby-red" />
                Open Map
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 sm:max-w-lg">
              <div className="rounded-xl border border-border bg-white/90 p-3 shadow-2xs">
                <p className="text-lg font-extrabold text-crabby-red">1–4 Days</p>
                <p className="text-xs text-muted-foreground">Flexible itineraries</p>
              </div>
              <div className="rounded-xl border border-border bg-white/90 p-3 shadow-2xs">
                <p className="text-lg font-extrabold text-crabby-green">Shared</p>
                <p className="text-xs text-muted-foreground">Boat & pakyaw math</p>
              </div>
              <div className="rounded-xl border border-border bg-white/90 p-3 shadow-2xs">
                <p className="text-lg font-extrabold text-crabby-black">₱0 Login</p>
                <p className="text-xs text-muted-foreground">Instant public access</p>
              </div>
            </div>
          </div>

          {/* Mascot showcase card */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex w-full max-w-md flex-col items-center rounded-3xl border border-border bg-white p-6 shadow-xl sm:p-8">
              <div className="vinta-diamonds absolute inset-x-0 top-0 h-28 rounded-t-3xl opacity-65" />
              <div className="relative z-10 flex flex-col items-center">
                <Badge className="mb-3 bg-crabby-red text-white shadow-xs">
                  Explore More. Spend Smarter.
                </Badge>
                <CrabbyMascot size="hero" animate />
                <div className="mt-4 w-full rounded-2xl border border-crabby-green/25 bg-crabby-cream/45 p-4 text-center">
                  <p className="text-sm font-bold text-crabby-black">
                    &ldquo;¡Bienvenidos! Ready for Pink Beach, Satti, or Fort
                    Pilar?&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Tell me your group size and budget — I&apos;ll split shared
                    boats & tricycles automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED DESTINATIONS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge className="bg-crabby-cream text-crabby-black">
              Zamboanga Highlights
            </Badge>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-crabby-black sm:text-3xl">
              Featured Destinations
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
              Iconic islands, cool waterfalls, historic forts, and vibrant
              weaving culture across Asia&apos;s Latin City.
            </p>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-crabby-red hover:underline"
          >
            View all spots & eats
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-border bg-crabby-cream/35 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge className="bg-white text-crabby-green border border-crabby-green/30">
              Simple 3-Step Flow
            </Badge>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-crabby-black sm:text-3xl">
              How Crabby Works
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
              Choose your preferences, generate your trip, explore the map, and
              review your budget in seconds.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative flex flex-col rounded-2xl border border-border bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-crabby-cream text-crabby-red">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-sm font-bold text-crabby-green">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-crabby-black">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-2xl border border-crabby-red/20 bg-white p-6 text-center shadow-sm sm:flex-row sm:justify-between sm:text-left">
            <div>
              <p className="text-lg font-bold text-crabby-black">
                Ready to build your Zamboanga itinerary?
              </p>
              <p className="text-sm text-muted-foreground">
                Try the Solo Explorer (₱1,000) or Barkada Adventure (5 pax, ₱4,000)
                one-click presets!
              </p>
            </div>
            <Link
              href="/plan"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-crabby-red px-6 text-sm font-bold text-white shadow-sm hover:bg-crabby-red/90"
            >
              Start Planning Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CHAVACANO TRANSLATOR CALLOUT */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-crabby-black p-6 text-white shadow-xl sm:p-10">
          <div
            aria-hidden="true"
            className="vinta-diamonds absolute inset-y-0 right-0 w-1/2 opacity-15"
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <Badge className="bg-crabby-red text-white">
                <Languages className="mr-1 h-3.5 w-3.5" />
                New: Chavacano Live Translator
              </Badge>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Speak Tagalog. Be understood in Chavacano.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
                Tap the mic and let Crabby translate live, speak the phrase
                aloud, and show a giant screen to a boatman, driver, or
                server. The curated phrasebook keeps working even without
                signal.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Link
                  href="/salita"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-crabby-black transition-colors hover:bg-crabby-cream"
                >
                  Open Chavacano Translator
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-white/70">
                  <Mic className="h-3.5 w-3.5 text-crabby-cream" />
                  Live speech
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-white/70">
                  <WifiOff className="h-3.5 w-3.5 text-crabby-cream" />
                  Offline cards
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur-sm sm:p-5">
              <p className="text-[10px] font-bold tracking-[0.2em] text-crabby-cream/70 uppercase">
                Say this to a boatman
              </p>
              <p className="mt-2 text-2xl leading-tight font-extrabold text-white">
                De cuanto el pasaje na bote?
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                How much is the boat fare? · deh KWAN-to el pa-SA-he na BO-te
              </p>
              <div className="mt-4 flex items-center gap-2 text-[11px] font-medium text-white/45">
                <Mic className="h-3.5 w-3.5" />
                {CHAVACANO_PHRASES.length} curated phrases · no signal needed
              </div>
            </div>
          </div>
        </div>
      </section>

      <CrabbyAssistant />
    </div>
  );
}
