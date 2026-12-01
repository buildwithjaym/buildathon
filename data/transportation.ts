import type { TransportationOption } from "@/types/transportation";

export const TRANSPORTATION_OPTIONS: TransportationOption[] = [
  {
    id: "jeepney",
    name: "Public Jeepney",
    mode: "jeepney",
    description:
      "The most budget-friendly way to travel along major Zamboanga City corridors such as Downtown, Canelar, Tetuan, Pasonanca, and Calarian.",
    pricingModel: "per_person",
    estimatedCostMin: 14,
    estimatedCostMax: 15,
    estimatedCostTypical: 15,
    capacity: 18,
    supportsPakyaw: false,
    bestFor: ["Solo travelers", "City routes", "Tight budgets"],
    routeNotes:
      "Check the signboard on the windshield (e.g., Pasonanca, Calarian, Tetuan, Canelar) or ask the driver before boarding.",
    warnings: [
      "Fares are indicative minimum estimates and may vary slightly by distance.",
    ],
    dataSource: "Local commuter fare reference (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "tricycle-short",
    name: "Tricycle (Short-Distance Ride)",
    mode: "tricycle",
    description:
      "Convenient point-to-point city transport for short hops between Paseo del Mar, Fort Pilar, downtown eateries, and hotels.",
    pricingModel: "per_trip",
    estimatedCostMin: 35,
    estimatedCostMax: 50,
    estimatedCostTypical: 35,
    capacity: 3,
    supportsPakyaw: false,
    bestFor: ["Short hops", "1–3 travelers", "Door-to-door convenience"],
    routeNotes:
      "Agree on the fare before riding. Up to 3 passengers typically fit comfortably in a standard city tricycle.",
    warnings: [
      "Rates depend on distance, time of day, and luggage.",
    ],
    dataSource: "Local tricycle fare estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "tricycle-pakyaw",
    name: "Tricycle (Chartered / Pakyaw)",
    mode: "tricycle",
    description:
      "Private hire of an entire tricycle for custom city stops or farther routes like Pasonanca Park or Upper Calarian.",
    pricingModel: "per_vehicle",
    estimatedCostMin: 100,
    estimatedCostMax: 200,
    estimatedCostTypical: 120,
    capacity: 4,
    supportsPakyaw: true,
    pakyawExplanation:
      "\"Pakyaw\" means chartering the entire vehicle for your group instead of paying per seat. Splitting a ₱120–₱150 pakyaw among 3–4 travelers can be nearly as cheap as commuting while going directly to your stop.",
    bestFor: ["Couples", "Small groups (3–4 pax)", "Multi-stop city trips"],
    routeNotes:
      "Always negotiate and confirm the total pakyaw rate and whether it covers one-way or roundtrip waiting time.",
    warnings: [
      "Pakyaw rates vary by distance and waiting time; confirm before departure.",
    ],
    dataSource: "Local commuter estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "boat-sta-cruz",
    name: "Sta. Cruz Island Boat Rental",
    mode: "boat",
    description:
      "Official outrigger boat transfer from Paseo del Mar / Santa Cruz dock to Great Santa Cruz Island (Pink Beach) and back.",
    pricingModel: "per_boat",
    estimatedCostMin: 1000,
    estimatedCostMax: 1200,
    estimatedCostTypical: 1100,
    capacity: 10,
    supportsPakyaw: true,
    pakyawExplanation:
      "Boat rentals are priced per boat rather than per head. A group of 5–10 shares one boat, drastically lowering the per-person cost compared to solo travel.",
    bestFor: ["Pink Beach visitors", "Barkada & families", "Shared group savings"],
    routeNotes:
      "Confirm boat slot, registration, and return cutoff time with the local tourism desk at Paseo del Mar before boarding.",
    warnings: [
      "Sea conditions and coast guard advisories affect daily boat operations.",
      "Additional island entrance or environmental fees may apply per person.",
    ],
    dataSource: "Zamboanga island boat estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "boat-once-islas",
    name: "Once Islas Boat Rental",
    mode: "boat",
    description:
      "Chartered motorized boat for island hopping across the Once Islas cluster (such as Bisaya-Bisaya, Siromon, Baong, and Buh-buh).",
    pricingModel: "per_boat",
    estimatedCostMin: 1400,
    estimatedCostMax: 2500,
    estimatedCostTypical: 1800,
    capacity: 9,
    supportsPakyaw: true,
    pakyawExplanation:
      "Once Islas boat rates depend on the number of islands visited and boat size, charged per boat (up to ~9 passengers). Groups split the flat boat fee evenly.",
    bestFor: ["Island hopping", "Barkada (4–9 pax)", "Full-day coastal trips"],
    routeNotes:
      "Coordinate advance booking and barangay tourism registration in Panubigan before heading to the jump-off point.",
    warnings: [
      "Check current island packages, boat capacities, and weather clearances before traveling.",
    ],
    dataSource: "Once Islas tourism estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "bus-sibulao",
    name: "Rural Bus (to Sibulao / Vitali Junction)",
    mode: "bus",
    description:
      "Inter-barangay bus departing from Zamboanga Integrated Bus Terminal (Divisoria) heading east toward Sibulao for Merloquet Falls.",
    pricingModel: "per_person",
    estimatedCostMin: 75,
    estimatedCostMax: 95,
    estimatedCostTypical: 80,
    capacity: 45,
    supportsPakyaw: false,
    bestFor: ["Budget travelers to Merloquet Falls", "Solo & small groups"],
    routeNotes:
      "Tell the conductor to drop you at the Sibulao / Merloquet Falls jump-off junction, then transfer to a habal-habal.",
    warnings: [
      "Verify bus departure times for the return trip so you do not get stranded late afternoon.",
    ],
    dataSource: "Local transit estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "habal-habal",
    name: "Habal-habal (Mountain Motorcycle)",
    mode: "habal-habal",
    description:
      "Local motorcycle taxi used for upland or rural last-mile access from the highway junction into Merloquet Falls.",
    pricingModel: "per_vehicle",
    estimatedCostMin: 300,
    estimatedCostMax: 500,
    estimatedCostTypical: 400,
    capacity: 2,
    supportsPakyaw: true,
    pakyawExplanation:
      "Roundtrip habal-habal rides are commonly arranged as a pakyaw (waiting for you at the falls and bringing you back to the highway). Up to 2 passengers can share one motorcycle if light on bags, though 1 passenger per bike is more comfortable on steep roads.",
    bestFor: ["Merloquet Falls last-mile", "Adventure travelers"],
    routeNotes:
      "Agree on the roundtrip rate and waiting duration before leaving the highway junction.",
    warnings: [
      "Road conditions can be steep or slippery during rain; prioritize safety and helmets.",
    ],
    dataSource: "Local upland transport estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "indrive",
    name: "InDrive (App-Based Ride)",
    mode: "indrive",
    description:
      "App-based ride-hailing in Zamboanga City where passengers can view or propose transparent fare estimates for city trips.",
    pricingModel: "per_vehicle",
    estimatedCostMin: 120,
    estimatedCostMax: 260,
    estimatedCostTypical: 160,
    capacity: 4,
    supportsPakyaw: false,
    bestFor: ["Groups of 3–4", "Airport/hotel transfers", "Comfort in hot weather"],
    routeNotes:
      "Fare depends on pickup/drop-off distance and driver availability in the app.",
    warnings: [
      "Availability varies during peak hours and outer-barangay trips.",
    ],
    dataSource: "App ride-hailing city estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
  {
    id: "maxim",
    name: "Maxim (App-Based Ride / Trike)",
    mode: "maxim",
    description:
      "Popular local ride-hailing app offering affordable motorcycle, tricycle, and car rides within Zamboanga City.",
    pricingModel: "per_vehicle",
    estimatedCostMin: 70,
    estimatedCostMax: 200,
    estimatedCostTypical: 110,
    capacity: 4,
    supportsPakyaw: false,
    bestFor: ["Solo riders (bike)", "Small groups (car)", "Quick downtown hops"],
    routeNotes:
      "Choose motorcycle option for 1 pax or car/trike option for 2–4 pax directly inside the app.",
    warnings: [
      "Estimated fares fluctuate with demand and vehicle category selected.",
    ],
    dataSource: "App ride-hailing city estimate (provisional)",
    lastVerifiedDate: "2026-11-01",
    verificationStatus: "provisional",
  },
];
