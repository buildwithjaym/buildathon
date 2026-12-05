export type TravelInterest =
  | "Beach and Island"
  | "History and Culture"
  | "Food Trip"
  | "Nature and Adventure"
  | "Waterfalls"
  | "Local Experiences"
  | "Family-Friendly Activities";

export type ServiceNeeded =
  | "Tourist Attractions"
  | "Transportation Guide"
  | "Restaurants and Food"
  | "Hotels and Accommodation"
  | "Activities and Experiences";

export type Allergen =
  | "Peanuts"
  | "Tree Nuts"
  | "Shellfish"
  | "Fish"
  | "Dairy"
  | "Eggs"
  | "Soy"
  | "Wheat/Gluten";

export type DietaryPreference =
  | "No Specific Preference"
  | "Vegetarian"
  | "Vegan"
  | "Halal"
  | "Pescatarian";

export type TravelerPreset = "solo" | "couple" | "barkada" | "group";

export type BudgetTier = "backpacking" | "moderate" | "comfort" | "custom";

export type BudgetMode = "total" | "per_person";

export interface TripPreferences {
  destination: "Zamboanga City";
  /** Optional ISO date (YYYY-MM-DD) for the first day of the trip. */
  startDate?: string;
  durationDays: number;
  travelers: number;
  travelerPreset: TravelerPreset;
  budgetMode: BudgetMode;
  budgetTier: BudgetTier;
  budgetAmount: number;
  interests: TravelInterest[];
  services: ServiceNeeded[];
  allergies: Allergen[];
  customAllergy: string;
  dietaryPreference: DietaryPreference;
}
