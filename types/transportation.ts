import type { VerificationStatus } from "./destination";

export type TransportMode =
  | "jeepney"
  | "tricycle"
  | "boat"
  | "habal-habal"
  | "indrive"
  | "maxim"
  | "bus";

export type TransportPricingModel =
  | "per_person"
  | "per_vehicle"
  | "per_boat"
  | "per_trip";

export interface TransportationOption {
  id: string;
  name: string;
  mode: TransportMode;
  description: string;
  pricingModel: TransportPricingModel;
  estimatedCostMin: number;
  estimatedCostMax: number;
  estimatedCostTypical: number;
  capacity: number;
  supportsPakyaw: boolean;
  pakyawExplanation?: string;
  bestFor: string[];
  routeNotes: string;
  warnings: string[];
  dataSource: string;
  lastVerifiedDate: string;
  verificationStatus: VerificationStatus;
}

export interface TransportationCostCalculation {
  option: TransportationOption;
  travelers: number;
  unitsNeeded: number;
  groupCostMin: number;
  groupCostMax: number;
  groupCostTypical: number;
  perPersonMin: number;
  perPersonMax: number;
  perPersonTypical: number;
  explanation: string;
}
