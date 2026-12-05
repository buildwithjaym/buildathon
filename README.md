![CRABBY Animated Explorer Banner](public/images/crabby-readme-banner.svg)

# CRABBY — The Zamboanga Budget Buddy

**Explore More. Spend Smarter.**

CRABBY is a public, zero-login tourism recommendation, itinerary sequencing, and budget-planning web application for **Zamboanga City, Philippines**, built for the **Zamboanga 2026 Buildathon**.

---

## Core Capabilities

| Capability | Route / Module | Highlights |
| :--- | :--- | :--- |
| **Animated Crabby Preloader** | `components/brand/crabby-preloader.tsx`, `app/layout.tsx` | Articulated SVG crab mascot with waving pincer, scuttling legs, blinking eyes, explorer pith helmet, Yakan bandana, progress bar, and instant skip control on initial page load. |
| **Smart Trip Planner** | `/plan` (`components/planner/trip-planner.tsx`) | 3-step wizard with one-click presets (*Solo Explorer* and *Barkada Adventure*), trip start date with weekday labels, duration slider (1–4 days), traveler stepper, PHP budget slider (`₱500–₱100,000`), interest chips, service filters, food allergy/dietary exclusions, and a 3-stage animated generation sequence. |
| **Weather-Aware Island Planner** | `/results` (`components/weather/`, `lib/weather.ts`, `lib/weather-planner.ts`) | Live Open-Meteo forecast for Zamboanga City, weekday dates for every day, rain/wind/temperature cards, island vs. waterfall suitability badges, automatic placement of Sta. Cruz / Once Islas / Merloquet Falls on the clearest days, same-day boat + waterfall conflict warnings, and graceful seasonal estimates beyond the 16-day forecast window. |
| **Animated Stop-by-Stop Journey** | `/results` (`components/itinerary/animated-stop-journey.tsx`) | Celebratory output reveal presenting trips sequentially as **Stop 1 → Stop 2 → Stop N** with animated route connectors, Play/Pause tour playback, Replay Reveal, day filtering, animated sun/cloud/rain icons, weather-aware day tabs, and live stop spotlights. |
| **Crabby AI Travel Concierge** | `components/brand/crabby-assistant.tsx`, `lib/crabby-chat.ts`, `app/api/chat/route.ts` | Interactive floating chat assistant supporting natural-language budget/group/interest/allergy queries, animated typing state, structured Stop 1 → Stop 2 → Stop 3 cards, one-click itinerary additions, and optional `GEMINI_API_KEY` enhancement. |
| **Rule-Based Recommendation Engine** | `lib/recommendation-engine.ts` | Deterministic weighted scoring (30% interest, 30% budget, 20% group suitability, 10% duration, 10% service) plus hard exclusions for confirmed allergens, boat capacities, and strict budget limits. |
| **Shared Transportation Calculator** | `lib/transportation-calculator.ts` | Calculates per-person, per-vehicle, per-boat, and *pakyaw* shared fares using `Ceiling(travelers / capacity)` across jeepneys, tricycles, rural buses, habal-habal, ride-hailing, and island boats. |
| **Interactive Route Map** | `/map` & `/results` (`components/map/tourism-map.tsx`) | Powered by MapLibre GL + CARTO basemap with category filters, numbered Stop pins, animated Stop 1 → Stop N `<MapRoute>` playback, and camera fly-to transitions. |
| **Destinations & Eats Directory** | `/destinations` (`components/destinations/destination-grid.tsx`) | Searchable catalog of Zamboanga islands, waterfalls, heritage landmarks, local dining spots, activities, and stays. |
| **Share & Export My Trip** | `/results` (`components/share/`), `lib/share-trip.ts` | Zero-login share links that rebuild the exact stop sequence, QR code scanning, native device sharing, copy link, and a printable/PDF pocket itinerary with transit notes, budget lines, and allergy guardrails. |
| **Chavacano Live Translator** | `/salita` (`components/translate/`, `lib/chavacano.ts`, `app/api/translate/route.ts`) | Speech-first Tagalog/English → Zamboangueño Chavacano translator with live interim results, spoken output, auto-speak, copy, recent phrases, a full-screen “show to a local” card, and a ~95-card offline phrasebook across eight travel categories. Optional `GEMINI_API_KEY` enables AI-assisted drafts; the curated engine and phrasebook work with no key or signal. |

---

## Brand Color System

CRABBY uses a high-contrast coastal Vinta-inspired palette engineered for legibility and vibrant visual hierarchy across light surfaces:

| Role | Color Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| Primary Brand / CTA | **Vinta Crimson** | `#E50914` | Primary buttons, Stop 1 pins, active highlights, Crabby shell |
| Deep Crimson Accent | **Ruby Shadow** | `#D40B14` | Gradient depth, hover states, secondary shell limbs |
| Warm Highlight Surface | **Explorer Cream** | `#FFF0C2` | Badges, hero cards, pith helmet, spotlight containers |
| Primary Canvas | **Coastal Ivory** | `#FFFDF7` | Page background and preloader backdrop |
| Natural Accent | **Zamboanga Sage** | `#789B54` | Nature pins, budget-safe indicators, backpack & bandana |
| Ink & Typography | **Obsidian Black** | `#171717` | Primary headings, high-contrast outlines, Stop 3 pills |
| Subtle Divider | **Sandstone Border** | `#E8DEC2` | Card outlines, input borders, timeline dividers |

---

## Animated Crabby & Route Motion Architecture

1. **Initial Web Splash (`CrabbyPreloader` & `AnimatedCrabbySvg`)**
   - Mounted in `app/layout.tsx` so opening or refreshing the web app plays an animated Crabby welcome sequence before revealing the interface.
   - Animates individual body parts (`crab-claw-wave`, `crab-body-bob`, `crab-leg-scuttle-a`, `crab-leg-scuttle-b`, `crab-eye-blink`, `crab-scuttle-track`) defined in `app/globals.css`.
   - Reused in `TripPlanner` during itinerary generation and in `ResultsDashboard` during client hydration.

2. **Output Reveal & Tour Playback (`AnimatedStopJourney`)**
   - Automatically greets visitors on `/results` with a sequential **Stop 1 → Stop 2 → Stop N** card entrance (`stop-card-reveal`), flowing dashed connectors (`route-dash-flow` / `route-dash-flow-vertical`), and an active spotlight cycle (`stop-ping-ring`).
   - Users can pause/resume the guided tour, jump to any Stop pill, or replay the full reveal anytime.

3. **Timeline & Map Synchronization**
   - `ItineraryTimeline` and `ItineraryItemCard` label each stop explicitly (`Stop 1`, `Stop 2`, `Stop 3`) along an animated vertical connector rail.
   - `TourismMap` renders numbered pins and an **Animate Route** mode that sweeps `<RouteProgress>` from Stop 1 through the final stop.

4. **Accessibility**
   - All custom animations in `app/globals.css`, `CrabbyPreloader`, and route components respect `@media (prefers-reduced-motion: reduce)`.

---

## Date & Weather Intelligence

1. **Real trip calendar**
   - `TripPreferences.startDate` (ISO `YYYY-MM-DD`) flows through the planner, results dashboard, share links, and printed itinerary.
   - `lib/trip-dates.ts` adds weekday/date labels without timezone drift.

2. **Forecast with graceful degradation**
   - `lib/weather.ts` requests `weather_code`, temperature, precipitation, and wind from Open-Meteo (no API key).
   - Dates inside the 16-day window get a live forecast; past dates, far-future dates, and network failures fall back to transparent seasonal estimates.
   - The UI distinguishes `forecast` from `climatology` so estimates are never presented as live data.

3. **Weather-smart scheduling**
   - Island, waterfall, and coastal stops get separate suitability scores based on rain, wind, and heat.
   - `lib/weather-planner.ts` moves island and waterfall stops onto the best-weather day, preferring empty slots and otherwise swapping with a non-outdoor stop so each day keeps the same number of activities.
   - The dashboard shows moved stops with an **Undo** action.
   - Same-day boat + waterfall clashes and unsafe boat/falls weather are surfaced as explicit conflicts.

---

## Chavacano Live Translator

1. **Speech-first translation**
   - `/salita` uses the browser Web Speech API for live Tagalog (`fil-PH`) or English (`en-PH`) recognition with interim results translated as you speak.
   - Chavacano output is read aloud through SpeechSynthesis, preferring an `es-PH`/Spanish voice to approximate Zamboangueño pronunciation.
   - Browsers without speech APIs fall back cleanly to typed input and the phrasebook cards.

2. **Hybrid offline engine**
   - `lib/chavacano.ts` resolves curated phrasebook cards first, then applies Tagalog/English sentence patterns, a travel dictionary, and Spanish number handling.
   - Results are labelled `curated`, `pattern`, `dictionary`, `ai`, or `none`, with honest confidence badges and safety notes.
   - The engine never invents prices, schedules, or places; unknown sentences return an empty result instead of gibberish.

3. **Optional AI assist**
   - `app/api/translate/route.ts` returns the offline draft by default.
   - When `GEMINI_API_KEY` is configured, tapping **Improve with AI** asks Gemini for a natural Chavacano phrasing and pronunciation hint, with a short timeout and offline fallback.

4. **Phrasebook and attribution**
   - `data/chavacano-phrases.ts` ships ~95 traveler phrases across essentials, greetings, directions, boats, market, food/allergies, emergencies, and island days.
   - Entries include Tagalog, English, Chavacano, pronunciation hints, aliases, and searchable notes.
   - Curated content is adapted from [Wikivoyage's Chavacano phrasebook](https://en.wikivoyage.org/wiki/Chavacano_phrasebook) under CC BY-SA 4.0.
   - For medical, legal, or safety conversations, use a human interpreter or a local tourism officer; the app says this explicitly.

---

## Project Structure

```text
app/
  api/chat/route.ts               # POST /api/chat route handler (grounded + optional Gemini)
  api/translate/route.ts          # POST /api/translate offline engine + optional Gemini assist
  destinations/page.tsx           # Zamboanga destinations & eats directory
  map/page.tsx                    # Standalone interactive Zamboanga map
  plan/page.tsx                   # 3-step smart trip planner
  results/page.tsx                # Itinerary, animated Stop journey, map, & budget dashboard
  salita/page.tsx                 # Chavacano live translator & offline phrasebook
  globals.css                     # Theme tokens, Vinta patterns, and custom keyframes
  layout.tsx                      # Root layout with CrabbyPreloader, Navbar, and Footer
  page.tsx                        # Landing page
components/
  brand/
    crabby-assistant.tsx          # Interactive Crabby AI Chatbot & Smart Tips widget
    crabby-mascot.tsx             # PNG mascot wrapper with fallback card
    crabby-preloader.tsx          # Articulated AnimatedCrabbySvg + splash preloader
  itinerary/
    animated-stop-journey.tsx     # Animated Stop 1 -> Stop N showcase & tour player
    itinerary-item.tsx            # Numbered Stop card with transit & warning blocks
    itinerary-timeline.tsx        # Day-by-day timeline with animated stop connectors
  map/
    destination-marker.tsx        # Category pins with optional Stop number badges
    tourism-map.tsx               # Interactive MapLibre GL map with animated route playback
  planner/                        # Wizard steps, budget slider, allergy/interest selectors
  results/                        # Results dashboard, recommendation cards, transport panel
  share/                          # Share dialog (link + QR) and printable/PDF itinerary
  translate/                      # Chavacano translator, result card, phrasebook & full-screen card
  weather/                        # Animated weather icons and weather-smart day outlook
data/
  activities.ts                   # Cultural activities & accommodation tiers
  chavacano-phrases.ts            # Curated Chavacano phrasebook with aliases & pronunciations
  destinations.ts                 # Zamboanga attractions & natural spots
  restaurants.ts                  # Local dining stops with allergen metadata
  transportation.ts               # Jeepney, tricycle, pakyaw, bus, habal-habal & boat fares
hooks/
  use-speech.ts                   # Web Speech recognition + Spanish-voice speech synthesis hooks
lib/
  budget-calculator.ts            # Group/per-person totals, transit math & savings swaps
  chavacano.ts                    # Offline phrase matching, pattern rules, dictionary & search engine
  crabby-chat.ts                  # Natural-language parser & Stop 1-3 route recommender
  destination-filter.ts           # Search, category & allergen/dietary safety checks
  itinerary-generator.ts          # Budget-strict sequential itinerary builder
  recommendation-engine.ts        # Weighted scoring & constraint filtering
  share-trip.ts                   # Compact URL encode/decode for zero-login trip sharing
  storage.ts                      # Browser localStorage persistence + weather-optimization flags
  transportation-calculator.ts    # Shared vehicle & boat splitting calculator
  travel-tips.ts                  # Contextual rule-based travel tips
  trip-dates.ts                   # ISO date parsing, weekday labels & date-range helpers
  weather.ts                      # Open-Meteo forecast, seasonal fallback, suitability & conflicts
  weather-planner.ts              # Weather-smart island/waterfall day assignment
tests/
  run-tests.ts                    # Engine, budget, allergy, filter, share, date, weather & Chavacano tests
```

---

## Mascot Assets

- **Static / Hero Mascot**: `public/images/crabby-mascot.png` (rendered by `CrabbyMascot` with a clean fallback slot if absent).
- **Animated Vector Mascot**: `AnimatedCrabbySvg` in `components/brand/crabby-preloader.tsx` for interactive splash and loading animations.
- **README Animated Banner**: `public/images/crabby-readme-banner.svg`.

---

## Tech Stack

- **Framework**: Next.js 16.4.6 (App Router, Turbopack), React 19, TypeScript (strict)
- **Styling**: Tailwind CSS v4, `tw-animate-css`, shadcn/ui (`@base-ui/react`)
- **Mapping**: `maplibre-gl`, Mapcn (`components/ui/map.tsx`), CARTO basemap
- **Persistence**: Deterministic TypeScript engines + browser `localStorage` (zero login required)
- **Optional LLM Polish**: Set `GEMINI_API_KEY` in `.env.local` to let `/api/chat` enhance conversational phrasing while keeping all stop prices and routes strictly grounded in local data

---

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Testing & Verification

```bash
# Engine, budget, allergy, filter, share, date, weather, and chatbot tests
npx tsx tests/run-tests.ts

# TypeScript strict check
npx tsc --noEmit

# ESLint check
npm run lint

# Production build
npm run build
npm run start
```

---

## Indicative Pricing Notice

All destination fees, food estimates, accommodation ranges, and transportation fares in CRABBY are provisional indicative figures only. Always confirm current rates, operating schedules, boat registration rules, and allergen/ingredient details with local tourism offices and service providers before traveling.
