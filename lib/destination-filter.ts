import type { TourismEntry } from "@/types/destination";
import type { Allergen, DietaryPreference } from "@/types/trip";

export interface AllergenEvaluation {
  excluded: boolean;
  excludeReason?: string;
  warningNotice?: string;
}

export function evaluateFoodSafety(
  entry: TourismEntry,
  selectedAllergies: Allergen[],
  customAllergy: string,
  dietaryPreference: DietaryPreference,
): AllergenEvaluation {
  if (entry.serviceType !== "Restaurants and Food") {
    return { excluded: false };
  }

  const confirmed = entry.confirmedAllergens ?? [];
  const possible = entry.possibleAllergens ?? [];
  const keywords = (entry.allergenKeywords ?? []).map((k) => k.toLowerCase());
  const normalizedCustom = customAllergy.trim().toLowerCase();

  // Hard exclusion for confirmed allergen match
  const matchedConfirmed = selectedAllergies.filter((allergen) =>
    confirmed.includes(allergen),
  );
  if (matchedConfirmed.length > 0) {
    return {
      excluded: true,
      excludeReason: `Excluded due to confirmed allergen match: ${matchedConfirmed.join(", ")}.`,
    };
  }

  // Hard exclusion for custom allergy matching confirmed text/keywords
  if (normalizedCustom.length >= 2) {
    const confirmedTextMatch =
      confirmed.some((a) => a.toLowerCase().includes(normalizedCustom)) ||
      keywords.some((k) => k.includes(normalizedCustom)) ||
      entry.description.toLowerCase().includes(normalizedCustom);

    if (confirmedTextMatch) {
      return {
        excluded: true,
        excludeReason: `Excluded because menu references "${customAllergy.trim()}".`,
      };
    }
  }

  // Dietary preference checks
  const tags = entry.dietaryTags ?? [];
  if (dietaryPreference === "Vegan") {
    if (!tags.includes("Vegan")) {
      return {
        excluded: true,
        excludeReason: "Excluded: no verified Vegan menu items recorded.",
      };
    }
  } else if (dietaryPreference === "Vegetarian") {
    if (!tags.includes("Vegetarian") && !tags.includes("Vegan")) {
      return {
        excluded: true,
        excludeReason: "Excluded: primarily meat or seafood specialty without verified Vegetarian focus.",
      };
    }
  } else if (dietaryPreference === "Pescatarian") {
    if (
      !tags.includes("Pescatarian") &&
      !tags.includes("Vegetarian") &&
      !tags.includes("Vegan")
    ) {
      return {
        excluded: true,
        excludeReason: "Excluded: primarily meat-based menu.",
      };
    }
  }

  // Warnings for unverified ingredients, possible allergens, or Halal verification
  const notices: string[] = [];

  const matchedPossible = selectedAllergies.filter((allergen) =>
    possible.includes(allergen),
  );
  if (matchedPossible.length > 0) {
    notices.push(
      `Possible ${matchedPossible.join(", ")} presence or cross-contact — verify directly with kitchen staff.`,
    );
  }

  if (entry.allergenSafetyStatus === "unverified_ingredients") {
    notices.push(
      "Ingredient and cross-contact details are unverified. Confirm allergens with the vendor before ordering.",
    );
  }

  if (normalizedCustom.length >= 2) {
    notices.push(
      `Custom allergy ("${customAllergy.trim()}") cannot be guaranteed safe without direct kitchen confirmation.`,
    );
  }

  if (dietaryPreference === "Halal") {
    if (tags.includes("Halal")) {
      notices.push(
        "Listed as Halal-friendly locally, but formal certification is unverified — confirm on-site.",
      );
    } else {
      notices.push(
        "Halal status is unverified for this establishment; confirm directly before dining.",
      );
    }
  }

  return {
    excluded: false,
    warningNotice: notices.length > 0 ? notices.join(" ") : undefined,
  };
}

export function filterDestinationsForExplore(
  entries: TourismEntry[],
  searchQuery: string,
  categoryFilter: string,
): TourismEntry[] {
  const query = searchQuery.trim().toLowerCase();

  return entries.filter((item) => {
    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;
    if (!matchesCategory) return false;

    if (!query) return true;

    return (
      item.name.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.shortDescription.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });
}
