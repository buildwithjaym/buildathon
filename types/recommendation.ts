import type {
  DestinationCategory,
  PricingUnit,
  VerificationStatus,
} from "./destination";
import type { ServiceNeeded } from "./trip";

export interface ScoreBreakdown {
  interest: number;
  budget: number;
  group: number;
  duration: number;
  service: number;
}

export interface RecommendationItem {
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
  estimatedUnitPrice: number;
  pricingUnit: PricingUnit;
  maxCapacity?: number;
  estimatedGroupCost: number;
  estimatedPerPersonCost: number;
  matchScore: number;
  scoreBreakdown: ScoreBreakdown;
  reason: string;
  warnings: string[];
  verificationStatus: VerificationStatus;
  allergenNotice?: string;
  operatingHours?: string;
  operatingHoursVerified: boolean;
  recommendedDurationMinutes: number;
  recommendedTransportIds: string[];
  associatedBoatId?: string;
}

export type ItinerarySlot = "Morning" | "Lunch" | "Afternoon" | "Evening";

export type ExpenseCategoryKey =
  | "transportation"
  | "boat_rentals"
  | "entrance_fees"
  | "food"
  | "accommodation"
  | "activities";

export interface ItineraryItem {
  id: string;
  day: number;
  slot: ItinerarySlot;
  title: string;
  destinationId: string;
  destinationName: string;
  category: DestinationCategory;
  location: string;
  estimatedGroupCost: number;
  estimatedPerPersonCost: number;
  expenseCategory: ExpenseCategoryKey;
  isSharedCost: boolean;
  transportationNotes: string;
  warnings: string[];
  latitude?: number;
  longitude?: number;
}

export interface ExpenseCategoryBreakdown {
  key: ExpenseCategoryKey;
  label: string;
  groupAmount: number;
  perPersonAmount: number;
  percentage: number;
}

export interface BudgetAlternativeSuggestion {
  title: string;
  description: string;
  potentialSavings: number;
}

export interface BudgetSummary {
  travelers: number;
  totalGroupExpenses: number;
  estimatedIndividualExpenses: number;
  availableGroupBudget: number;
  availablePerPersonBudget: number;
  remainingGroupBudget: number;
  remainingPerPersonBudget: number;
  utilizationPercent: number;
  isOverBudget: boolean;
  categoryBreakdown: ExpenseCategoryBreakdown[];
  cheaperAlternatives: BudgetAlternativeSuggestion[];
}
