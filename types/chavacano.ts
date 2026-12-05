export type ChavacanoSourceLanguage = "Tagalog" | "English";

export type ChavacanoCategory =
  | "essentials"
  | "greetings"
  | "directions"
  | "transport"
  | "market"
  | "food"
  | "emergency"
  | "island";

export type ChavacanoConfidence = "high" | "medium" | "low";

export type ChavacanoMethod =
  | "curated"
  | "pattern"
  | "dictionary"
  | "ai"
  | "none";

export type ChavacanoPhraseSource = "wikivoyage" | "adapted";

export interface ChavacanoPhrase {
  id: string;
  category: ChavacanoCategory;
  tagalog: string;
  english: string;
  chavacano: string;
  pronunciation?: string;
  note?: string;
  aliases?: string[];
  source?: ChavacanoPhraseSource;
  featured?: boolean;
}

export interface ChavacanoTranslation {
  input: string;
  sourceLanguage: ChavacanoSourceLanguage;
  chavacano: string;
  english?: string;
  pronunciation?: string;
  confidence: ChavacanoConfidence;
  method: ChavacanoMethod;
  phraseId?: string;
  note?: string;
  alternatives: ChavacanoPhrase[];
  aiAssisted?: boolean;
}

export interface ChavacanoCategoryInfo {
  id: ChavacanoCategory;
  label: string;
  tagalogLabel: string;
  blurb: string;
}

export interface SavedChavacanoTranslation {
  id: string;
  input: string;
  chavacano: string;
  sourceLanguage: ChavacanoSourceLanguage;
  createdAt: number;
}
