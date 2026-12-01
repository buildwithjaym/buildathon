import { TRANSPORTATION_OPTIONS } from "@/data/transportation";
import type {
  TransportationCostCalculation,
  TransportationOption,
} from "@/types/transportation";

export function calculateTransportCost(
  option: TransportationOption,
  travelers: number,
): TransportationCostCalculation {
  const safeTravelers = Math.max(1, Math.floor(travelers));
  const capacity = Math.max(1, option.capacity);

  let unitsNeeded = 1;
  let groupCostMin = option.estimatedCostMin;
  let groupCostMax = option.estimatedCostMax;
  let groupCostTypical = option.estimatedCostTypical;
  let explanation = "";

  if (option.pricingModel === "per_person") {
    unitsNeeded = 1;
    groupCostMin = option.estimatedCostMin * safeTravelers;
    groupCostMax = option.estimatedCostMax * safeTravelers;
    groupCostTypical = option.estimatedCostTypical * safeTravelers;
    explanation = `Per-person fare: ${safeTravelers} traveler${safeTravelers > 1 ? "s" : ""} × ₱${option.estimatedCostTypical.toLocaleString("en-PH")} typical.`;
  } else {
    unitsNeeded = Math.ceil(safeTravelers / capacity);
    groupCostMin = option.estimatedCostMin * unitsNeeded;
    groupCostMax = option.estimatedCostMax * unitsNeeded;
    groupCostTypical = option.estimatedCostTypical * unitsNeeded;

    const unitLabel =
      option.pricingModel === "per_boat"
        ? "boat"
        : option.mode === "habal-habal"
          ? "motorcycle"
          : "vehicle";

    explanation = `${unitsNeeded} ${unitLabel}${unitsNeeded > 1 ? "s" : ""} needed for ${safeTravelers} traveler${safeTravelers > 1 ? "s" : ""} (max ${capacity} pax/${unitLabel}). Shared cost = ₱${groupCostTypical.toLocaleString("en-PH")} ÷ ${safeTravelers}.`;
  }

  return {
    option,
    travelers: safeTravelers,
    unitsNeeded,
    groupCostMin,
    groupCostMax,
    groupCostTypical,
    perPersonMin: Math.round(groupCostMin / safeTravelers),
    perPersonMax: Math.round(groupCostMax / safeTravelers),
    perPersonTypical: Math.round(groupCostTypical / safeTravelers),
    explanation,
  };
}

export function getTransportCalculationById(
  transportId: string,
  travelers: number,
): TransportationCostCalculation | null {
  const option = TRANSPORTATION_OPTIONS.find((item) => item.id === transportId);
  if (!option) return null;
  return calculateTransportCost(option, travelers);
}

export function getAllTransportCalculations(
  travelers: number,
): TransportationCostCalculation[] {
  return TRANSPORTATION_OPTIONS.map((option) =>
    calculateTransportCost(option, travelers),
  );
}

export function chooseBestLandTransportForGroup(
  recommendedIds: string[],
  travelers: number,
  perPersonBudget: number,
): TransportationCostCalculation | null {
  const candidates = recommendedIds
    .filter((id) => !id.startsWith("boat-"))
    .map((id) => getTransportCalculationById(id, travelers))
    .filter((calc): calc is TransportationCostCalculation => calc !== null);

  if (candidates.length === 0) return null;

  // Prefer affordable per-person options; for groups of 3-4+, compare pakyaw vs per-person
  const sorted = [...candidates].sort((a, b) => {
    const aAffordable = a.perPersonTypical <= Math.max(40, perPersonBudget * 0.25);
    const bAffordable = b.perPersonTypical <= Math.max(40, perPersonBudget * 0.25);
    if (aAffordable !== bAffordable) return aAffordable ? -1 : 1;
    return a.perPersonTypical - b.perPersonTypical;
  });

  return sorted[0];
}
