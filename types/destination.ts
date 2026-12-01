import type {
  Allergen,
  DietaryPreference,
  ServiceNeeded,
  TravelInterest,
} from "./trip";

export type DestinationCategory =
  | "Beach & Island"
  | "History & Culture"
  | "Nature & Adventure"
  | "Waterfalls"
  | "Local Experiences"
  | "Food & Dining"
  | "Accommodation"
  | "Activities";

export type PricingUnit =
  | "per_person"
  | "per_group"
  | "per_boat"
  | "per_room"
  | "free";

export type GroupSuitability = "solo" | "couple" | "barkada" | "family" | "group";

export type VerificationStatus = "verified" | "provisional" | "unverified";

export type AllergenSafetyStatus =
  | "not_applicable"
  | "confirmed_allergens_listed"
  | "unverified_ingredients";

export interface TourismEntry {
  id: string;
  name: string;
  category: DestinationCategory;
  serviceType: ServiceNeeded;
  description: string;
  shortDescription: string;
  image: string;
  location: string;
  latitude: number;
  longitude: number;
  coordinatesApproximate: boolean;
  estimatedPrice: number;
  estimatedPriceMax?: number;
  pricingUnit: PricingUnit;
  maxCapacity?: number;
  operatingHours?: string;
  operatingHoursVerified: boolean;
  recommendedDurationMinutes: number;
  relevantInterests: TravelInterest[];
  groupSuitability: GroupSuitability[];
  highlights: string[];
  tips: string[];
  recommendedTransportIds: string[];
  associatedBoatId?: string;
  confirmedAllergens?: Allergen[];
  possibleAllergens?: Allergen[];
  allergenKeywords?: string[];
  allergenSafetyStatus?: AllergenSafetyStatus;
  dietaryTags?: DietaryPreference[];
  isAvailable: boolean;
  dataSource: string;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
}
