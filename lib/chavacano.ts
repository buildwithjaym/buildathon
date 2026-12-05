import {
  CHAVACANO_FEATURED_PHRASES,
  CHAVACANO_PHRASES,
} from "@/data/chavacano-phrases";
import type {
  ChavacanoCategory,
  ChavacanoCategoryInfo,
  ChavacanoPhrase,
  ChavacanoSourceLanguage,
  ChavacanoTranslation,
} from "@/types/chavacano";

export { CHAVACANO_FEATURED_PHRASES, CHAVACANO_PHRASES };

export const CHAVACANO_CATEGORIES: ChavacanoCategoryInfo[] = [
  {
    id: "essentials",
    label: "Essentials",
    tagalogLabel: "Mga kailangan",
    blurb: "Yes, no, thank you, and getting unstuck.",
  },
  {
    id: "greetings",
    label: "Greetings",
    tagalogLabel: "Pagbati",
    blurb: "Warm hellos and friendly goodbyes.",
  },
  {
    id: "directions",
    label: "Directions",
    tagalogLabel: "Direksyon",
    blurb: "Find the market, terminal, hotel, or CR.",
  },
  {
    id: "transport",
    label: "Boats & rides",
    tagalogLabel: "Bangka at biyahe",
    blurb: "Fares, schedules, life vests, and safe seas.",
  },
  {
    id: "market",
    label: "Market",
    tagalogLabel: "Palengke",
    blurb: "Prices, discounts, receipts, and ATMs.",
  },
  {
    id: "food",
    label: "Food & allergies",
    tagalogLabel: "Pagkain at allergy",
    blurb: "Order satti, ask about spice, stay safe.",
  },
  {
    id: "emergency",
    label: "Emergency",
    tagalogLabel: "Emergency",
    blurb: "Doctor, police, lost items, and urgent help.",
  },
  {
    id: "island",
    label: "Island days",
    tagalogLabel: "Isla",
    blurb: "Entrance fees, snorkeling, tides, and coral.",
  },
];

export const CHAVACANO_CATEGORY_MAP = new Map(
  CHAVACANO_CATEGORIES.map((category) => [category.id, category]),
);

const CATEGORY_ORDER = new Map(
  CHAVACANO_CATEGORIES.map((category, index) => [category.id, index]),
);

const POLITE_WORDS = new Set(["po", "nga", "ho", "man"]);
const SMALL_WORDS = new Set([
  "the",
  "a",
  "an",
  "ang",
  "ng",
  "sa",
  "mga",
  "some",
  "to",
  "of",
  "for",
  "in",
  "on",
  "at",
  "with",
  "and",
  "my",
  "our",
  "your",
  "ko",
  "mo",
  "namin",
  "natin",
  "ako",
]);

const TAGALOG_NUMBERS = [
  "zero",
  "isa",
  "dalawa",
  "tatlo",
  "apat",
  "lima",
  "anim",
  "pito",
  "walo",
  "siyam",
  "sampu",
  "labing-isa",
  "labindalawa",
  "labintatlo",
  "labing-apat",
  "labinlima",
  "labing-anim",
  "labimpito",
  "labing-walo",
  "labinsiyam",
  "dalawampu",
];

const ENGLISH_NUMBERS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];

const SPANISH_NUMBER_BASES: Record<number, string> = {
  0: "cero",
  1: "uno",
  2: "dos",
  3: "tres",
  4: "cuatro",
  5: "cinco",
  6: "seis",
  7: "siete",
  8: "ocho",
  9: "nueve",
  10: "diez",
  11: "once",
  12: "doce",
  13: "trece",
  14: "catorce",
  15: "quince",
  16: "dieciseis",
  17: "diecisiete",
  18: "dieciocho",
  19: "diecinueve",
  20: "veinte",
  30: "treinta",
  40: "cuarenta",
  50: "cincuenta",
  60: "sesenta",
  70: "setenta",
  80: "ochenta",
  90: "noventa",
  100: "cien",
};

const SMALL_NUMBER_WORDS: Record<string, string> = {
  isa: "uno",
  dalawa: "dos",
  tatlo: "tres",
  apat: "cuatro",
  lima: "cinco",
  anim: "seis",
  pito: "siete",
  walo: "ocho",
  siyam: "nueve",
  sampu: "diez",
  one: "uno",
  two: "dos",
  three: "tres",
  four: "cuatro",
  five: "cinco",
  six: "seis",
  seven: "siete",
  eight: "ocho",
  nine: "nueve",
  ten: "diez",
};

const PLACE_NAMES: Record<string, string> = {
  "sta cruz": "Sta. Cruz",
  "sta cruz island": "Isla de Sta. Cruz",
  "santa cruz": "Sta. Cruz",
  "santa cruz island": "Isla de Sta. Cruz",
  "once islas": "Once Islas",
  "merloquet falls": "Merloquet Falls",
  "pink beach": "Pink Beach",
  "pink sand beach": "Pink Beach",
  "fort pilar": "Fort Pilar",
  "pasonanca": "Pasonanca",
  "pasonanca park": "Pasonanca Park",
  "zamboanga city": "Zamboanga City",
  "zamboanga": "Zamboanga",
  "basilan": "Basilan",
  "vinta": "Vinta",
};

const NOUNS: Record<string, string> = {
  // English travel nouns
  toilet: "baño",
  bathroom: "baño",
  restroom: "baño",
  cr: "CR",
  "comfort room": "CR",
  market: "tiangue",
  terminal: "terminal",
  airport: "airport",
  hotel: "hotel",
  hospital: "hospital",
  doctor: "doctor",
  police: "pulis",
  boat: "bote",
  ferry: "barco",
  ship: "barco",
  island: "isla",
  beach: "playa",
  sea: "mar",
  ocean: "mar",
  water: "agua",
  food: "comida",
  rice: "kanon",
  chicken: "pollo",
  fish: "pescao",
  pork: "puerco",
  beef: "vaca",
  vegetables: "verdura",
  fruit: "frutas",
  coffee: "cafe",
  tea: "cha",
  beer: "cerveza",
  room: "cuarto",
  bed: "cama",
  towel: "toalla",
  soap: "jabon",
  bag: "bag",
  wallet: "petaca",
  phone: "cellphone",
  cellphone: "cellphone",
  ticket: "ticket",
  receipt: "resibo",
  menu: "menu",
  bill: "cuenta",
  check: "cuenta",
  table: "mesa",
  chair: "silla",
  "life vest": "life vest",
  snorkel: "snorkel",
  "entrance fee": "entrada",
  entrance: "entrada",
  sunset: "sunset",
  sunrise: "sunrise",
  picture: "retrato",
  photo: "retrato",
  shellfish: "shellfish",
  shrimp: "camaron",
  crab: "cangrejo",
  peanuts: "mani",
  peanut: "mani",
  "credit card": "credit card",
  atm: "ATM",
  wifi: "Wi-Fi",
  "wi-fi": "Wi-Fi",
  password: "password",
  medicine: "medicina",
  ambulance: "ambulancia",
  accident: "accidente",
  "police station": "estacion de pulis",
  key: "llave",
  road: "calle",
  street: "calle",
  "low tide": "low tide",
  "high tide": "high tide",
  coral: "coral",
  jellyfish: "jellyfish",
  lifeguard: "lifeguard",
  tricycle: "tricycle",
  jeepney: "jeep",
  jeep: "jeep",
  bus: "bus",
  taxi: "taxi",
  car: "coche",
  motorcycle: "motorciclo",
  bicycle: "bicicleta",
  fare: "pasaje",
  price: "precio",
  // Tagalog travel nouns
  banyo: "baño",
  pamasahe: "pasaje",
  bayad: "pago",
  presyo: "precio",
  palengke: "tiangue",
  merkado: "tiangue",
  tiangge: "tiangue",
  pamilihan: "tiangue",
  ospital: "hospital",
  doktor: "doctor",
  pulis: "pulis",
  bangka: "bote",
  bote: "bote",
  barko: "barco",
  isla: "isla",
  dagat: "mar",
  dalampasigan: "playa",
  tubig: "agua",
  pagkain: "comida",
  kanin: "kanon",
  manok: "pollo",
  isda: "pescao",
  baboy: "puerco",
  baka: "vaca",
  gulay: "verdura",
  prutas: "frutas",
  kape: "cafe",
  tsaa: "cha",
  serbesa: "cerveza",
  kuwarto: "cuarto",
  kama: "cama",
  tuwalya: "toalla",
  sabon: "jabon",
  pitaka: "petaca",
  telepono: "cellphone",
  selpon: "cellphone",
  resibo: "resibo",
  mesa: "mesa",
  silya: "silla",
  pasukan: "entrada",
  litrato: "retrato",
  larawan: "retrato",
  hipon: "camaron",
  alimango: "cangrejo",
  mani: "mani",
  gamot: "medicina",
  ambulansya: "ambulancia",
  aksidente: "accidente",
  susi: "llave",
  daan: "calle",
  kalye: "calle",
  dikya: "jellyfish",
  dyip: "jeep",
  sasakyan: "coche",
  motorsiklo: "motorciclo",
  bisikleta: "bicicleta",
};

const VERB_MAP: Record<string, string> = {
  // Tagalog verbs
  pumunta: "anda",
  punta: "anda",
  pupunta: "anda",
  umalis: "sali",
  aalis: "sali",
  kumain: "come",
  kain: "come",
  kakain: "come",
  uminom: "bebe",
  inom: "bebe",
  bumili: "compra",
  bili: "compra",
  bilhin: "compra",
  tingnan: "mira",
  makita: "mira",
  titingnan: "mira",
  maligo: "langoy",
  lumangoy: "langoy",
  magrenta: "renta",
  rentahan: "renta",
  matulog: "dormi",
  magbayad: "paga",
  bayaran: "paga",
  tumawag: "llama",
  tawagan: "llama",
  gamitin: "usa",
  gumamit: "usa",
  umupo: "senta",
  bumalik: "vuelve",
  babalik: "vuelve",
  maghintay: "espera",
  hintayin: "espera",
  kumuha: "saca",
  kunin: "saca",
  dalhin: "lleva",
  dalhan: "lleva",
  iwan: "deja",
  buksan: "abre",
  isara: "cerra",
  bayad: "paga",
  tulungan: "ayuda",
  // English verbs
  go: "anda",
  come: "come",
  eat: "come",
  drink: "bebe",
  buy: "compra",
  see: "mira",
  look: "mira",
  swim: "langoy",
  rent: "renta",
  sleep: "dormi",
  stay: "queda",
  pay: "paga",
  call: "llama",
  use: "usa",
  wait: "espera",
  take: "saca",
  bring: "lleva",
  return: "vuelve",
  leave: "sali",
  enter: "entra",
  open: "abre",
  close: "cerra",
  wash: "lava",
  park: "parquea",
  sit: "senta",
  help: "ayuda",
};

const FUNCTION_WORDS: Record<string, string> = {
  sa: "na",
  to: "na",
  into: "na",
  in: "na",
  on: "na",
  ng: "de",
  of: "de",
  para: "para",
  for: "para",
  at: "y",
  and: "y",
  ko: "mi",
  my: "mi",
  mo: "tu",
  your: "tu",
  namin: "nuestro",
  natin: "nuestro",
  our: "nuestro",
  ako: "yo",
  i: "yo",
  the: "el",
  ang: "el",
  a: "un",
  an: "un",
  some: "un",
  with: "con",
  please: "favor",
  po: "",
  ho: "",
  nga: "",
  ba: "ba",
};

const FILLER_WORDS = new Set([
  "the",
  "a",
  "an",
  "ang",
  "ng",
  "sa",
  "mga",
  "to",
  "of",
  "for",
  "in",
  "on",
  "at",
  "with",
  "and",
  "my",
  "our",
  "your",
  "ko",
  "mo",
  "namin",
  "natin",
  "ako",
  "i",
  "is",
  "are",
  "am",
  "do",
  "does",
  "can",
  "please",
  "po",
]);

interface PhrasePatternResult {
  chavacano: string;
  english?: string;
  note?: string;
}

interface PhrasePattern {
  id: string;
  regex: RegExp;
  run: (match: RegExpMatchArray) => PhrasePatternResult | null;
}

function stripDiacritics(value: string): string {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function normalizeChavacanoText(value: string): string {
  return stripDiacritics(value)
    .toLocaleLowerCase("en")
    .replace(/[’']/g, "'")
    .replace(/[.,!?;:"()[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function numberToSpanish(value: number): string {
  if (SPANISH_NUMBER_BASES[value]) return SPANISH_NUMBER_BASES[value];
  if (value > 20 && value < 30) {
    return `veinti${numberToSpanish(value - 20)}`;
  }
  if (value > 30 && value < 100) {
    const tens = Math.floor(value / 10) * 10;
    const units = value % 10;
    return `${numberToSpanish(tens)} y ${numberToSpanish(units)}`;
  }
  return String(value);
}

function replaceNumbersForMatching(
  value: string,
  sourceLanguage: ChavacanoSourceLanguage,
): string {
  const words =
    sourceLanguage === "Tagalog" ? TAGALOG_NUMBERS : ENGLISH_NUMBERS;
  return value.replace(/\b(\d{1,2})\b/g, (raw) => {
    const numeric = Number(raw);
    return words[numeric] ?? raw;
  });
}

function buildMatchKeys(value: string): string[] {
  const keys = new Set<string>();
  const base = value
    .split(/\s*\/\s*/)
    .map((part) => part.replace(/\([^)]*\)/g, " "))
    .map((part) => normalizeChavacanoText(part))
    .filter(Boolean);

  for (const key of base) {
    keys.add(key);
    const withoutPoliteness = key
      .split(" ")
      .filter((word) => !POLITE_WORDS.has(word))
      .join(" ")
      .trim();
    if (withoutPoliteness) keys.add(withoutPoliteness);
  }

  return [...keys];
}

function matchKeysForInput(
  value: string,
  sourceLanguage: ChavacanoSourceLanguage,
): string[] {
  const normalized = replaceNumbersForMatching(
    normalizeChavacanoText(value),
    sourceLanguage,
  );
  const keys = [normalized];
  const withoutPoliteness = normalized
    .split(" ")
    .filter((word) => !POLITE_WORDS.has(word))
    .join(" ")
    .trim();
  if (withoutPoliteness && withoutPoliteness !== normalized) {
    keys.push(withoutPoliteness);
  }
  return keys;
}

const PHRASE_INDEX: Record<
  ChavacanoSourceLanguage,
  Map<string, ChavacanoPhrase>
> = {
  Tagalog: new Map(),
  English: new Map(),
};

for (const phrase of CHAVACANO_PHRASES) {
  if (phrase.tagalog.includes("___")) {
    // Placeholder cards are useful to read, but they cannot be exact-matched.
  } else {
    for (const key of buildMatchKeys(phrase.tagalog)) {
      PHRASE_INDEX.Tagalog.set(key, phrase);
    }
  }

  if (phrase.english.includes("___")) {
    // Same as above for English placeholders.
  } else {
    for (const key of buildMatchKeys(phrase.english)) {
      PHRASE_INDEX.English.set(key, phrase);
    }
  }

  for (const alias of phrase.aliases ?? []) {
    for (const key of buildMatchKeys(alias)) {
      PHRASE_INDEX.Tagalog.set(key, phrase);
      PHRASE_INDEX.English.set(key, phrase);
    }
  }
}

interface NounTranslation {
  text: string;
  translated: number;
  unknown: number;
}

function stripLeadingArticle(value: string): string {
  return value
    .replace(/^(ang|the|a|an|ng|sa|mga|some|my|our|your)\s+/i, "")
    .trim();
}

function translateNounPhrase(raw: string): NounTranslation {
  const cleaned = raw.replace(/[.,!?;:]+$/g, "").replace(/\s+/g, " ").trim();
  const withoutArticle = stripLeadingArticle(cleaned);
  const key = normalizeChavacanoText(withoutArticle);

  if (PLACE_NAMES[key]) {
    return { text: PLACE_NAMES[key], translated: 1, unknown: 0 };
  }
  if (NOUNS[key]) {
    return { text: NOUNS[key], translated: 1, unknown: 0 };
  }
  if (SMALL_NUMBER_WORDS[key]) {
    return { text: SMALL_NUMBER_WORDS[key], translated: 1, unknown: 0 };
  }

  const tokens = withoutArticle.split(/\s+/).filter(Boolean);
  let translated = 0;
  let unknown = 0;

  const output = tokens.map((token) => {
    const tokenKey = normalizeChavacanoText(token);
    if (!tokenKey) return token;
    if (SMALL_NUMBER_WORDS[tokenKey]) {
      translated += 1;
      return SMALL_NUMBER_WORDS[tokenKey];
    }
    if (NOUNS[tokenKey]) {
      translated += 1;
      return NOUNS[tokenKey];
    }
    if (VERB_MAP[tokenKey]) {
      translated += 1;
      return VERB_MAP[tokenKey];
    }
    if (FUNCTION_WORDS[tokenKey] !== undefined) {
      translated += 1;
      return FUNCTION_WORDS[tokenKey];
    }
    if (/^\d{1,2}$/.test(tokenKey)) {
      translated += 1;
      return numberToSpanish(Number(tokenKey));
    }
    unknown += 1;
    return token;
  });

  return {
    text: output.filter(Boolean).join(" ").trim(),
    translated,
    unknown,
  };
}

interface VerbTranslation extends NounTranslation {
  rest: string;
}

function translateVerbPhrase(raw: string): VerbTranslation {
  const cleaned = raw
    .replace(/^(to|mag|mang|ma)\s+/i, "")
    .replace(/[.,!?;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const firstKey = normalizeChavacanoText(tokens[0] ?? "");
  const verb = VERB_MAP[firstKey];

  if (!verb) {
    const noun = translateNounPhrase(cleaned);
    return { ...noun, rest: "" };
  }

  let restTokens = tokens.slice(1);
  if (restTokens[0] && /^(ng|of)$/i.test(restTokens[0])) {
    restTokens = restTokens.slice(1);
  } else if (restTokens[0] && /^(sa|to)$/i.test(restTokens[0])) {
    restTokens = ["na", ...restTokens.slice(1)];
  }

  const rest = translateNounPhrase(restTokens.join(" "));
  return {
    text: [verb, rest.text].filter(Boolean).join(" ").trim(),
    rest: rest.text,
    translated: 1 + rest.translated,
    unknown: rest.unknown,
  };
}

function finish(chavacano: string, punctuation = "."): string {
  const cleaned = chavacano.replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const withPunctuation = /[.!?]$/.test(cleaned)
    ? cleaned
    : `${cleaned}${punctuation}`;
  return withPunctuation.charAt(0).toUpperCase() + withPunctuation.slice(1);
}

function noteForUnknown(unknown: number): string | undefined {
  return unknown > 0
    ? "Some words were kept as-is. Point to the phrase or try a shorter version."
    : undefined;
}

function looksLikePriceRequest(value: string): boolean {
  return /^(bawasan|bawas|tawaran|discount|lower|cheaper)/.test(value);
}

function looksLikeSwimming(value: string): boolean {
  return /^(maligo|lumangoy|langoy|swim)/.test(value);
}

function translatedTimeAction(value: string): string | null {
  if (/\b(aalis|sale|leaves?|departs?)\b/.test(value)) return "sale";
  if (/\b(babalik|vuelta|returns?)\b/.test(value)) return "vuelve";
  if (/\b(bukas|abre|opens?)\b/.test(value)) return "abre";
  if (/\b(sarado|cerra|closes?)\b/.test(value)) return "cerra";
  return null;
}

const TAGALOG_PATTERNS: PhrasePattern[] = [
  {
    id: "tl-where",
    regex: /^(?:nasaan|saan)\s+(?:ang\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Donde el ${target.text}?`,
        english: `Where is the ${stripLeadingArticle(match[1])}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-how-much",
    regex: /^magkano\s+(?:ba\s+)?(?:ang\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `De cuanto el ${target.text}?`,
        english: `How much is the ${stripLeadingArticle(match[1])}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-want-go",
    regex:
      /^gusto\s+(?:ko|namin|natin)\s+(?:pumunta|punta|pupunta)\s+(?:sa\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Quiere yo anda na ${target.text}.`,
        english: `I want to go to ${stripLeadingArticle(match[1])}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-want",
    regex: /^gusto\s+(?:ko|namin|natin)\s+(?:ng\s+)?(.+)$/,
    run: (match) => {
      const target = translateVerbPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Quiere yo ${target.text}.`,
        english: `I want ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-need",
    regex: /^kailangan\s+(?:ko|namin|natin)\s+(?:ng\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Necesita yo ${target.text}.`,
        english: `I need ${stripLeadingArticle(match[1])}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-have",
    regex: /^may\s+(.+?)\s+ba$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Tiene ba ${target.text}?`,
        english: `Is there ${stripLeadingArticle(match[1])}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-can",
    regex: /^pwede\s+ba(?:ng)?\s+(.+)$/,
    run: (match) => {
      const value = normalizeChavacanoText(match[1]);
      if (looksLikePriceRequest(value)) {
        return {
          chavacano: "Puede ba tu baja el precio?",
          english: "Can you lower the price?",
        };
      }
      if (looksLikeSwimming(value)) {
        const here = /\b(dito|dine|aqui)\b/.test(value);
        return {
          chavacano: `Puede ba langoy${here ? " aqui" : ""}?`,
          english: `Can we swim${here ? " here" : ""}?`,
        };
      }
      const target = translateVerbPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Puede ba ${target.text}?`,
        english: `Can we ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-please-give",
    regex: /^(?:pakibigay|pakiabot|pahingi)\s+(?:ng\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Favor dale conmigo ${target.text}.`,
        english: `Please give me ${stripLeadingArticle(match[1])}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-please-say",
    regex: /^(?:pakisabi|sabihin mo)\s+(.+)$/,
    run: (match) => ({
      chavacano: `Favor habla ${match[1]}.`,
      english: `Please say ${match[1]}.`,
      note: "This is a simple pattern; confirm names and details with a local.",
    }),
  },
  {
    id: "tl-help",
    regex: /^(?:tulungan|tulong)\s+(?:mo\s+)?(?:ako)?$/,
    run: () => ({
      chavacano: "Necesita yo ayuda.",
      english: "I need help.",
    }),
  },
  {
    id: "tl-dont-understand",
    regex: /^(?:hindi|wala)\s+(?:ko\s+)?(?:ma)?(?:intindihan|maintindihan)$/,
    run: () => ({
      chavacano: "Hende yo ta entende.",
      english: "I don't understand.",
    }),
  },
  {
    id: "tl-dont-eat",
    regex: /^hindi\s+(?:ako\s+)?(?:kumakain|kain)\s+(?:ng\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Hende yo ta come ${target.text}.`,
        english: `I don't eat ${stripLeadingArticle(match[1])}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-allergic",
    regex: /^allergic\s+ako\s+(?:sa\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Tiene yo alergia na ${target.text}.`,
        english: `I'm allergic to ${stripLeadingArticle(match[1])}.`,
        note: "For allergies, also show the ingredient to your server.",
      };
    },
  },
  {
    id: "tl-what-time",
    regex: /^anong\s+oras\s+(.+)$/,
    run: (match) => {
      const action = translatedTimeAction(normalizeChavacanoText(match[1]));
      if (action) {
        const target = translateNounPhrase(match[1]);
        return {
          chavacano: `Que hora ${action} el ${target.text}?`,
          english: `What time does the ${stripLeadingArticle(match[1])}?`,
        };
      }
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Que hora el ${target.text}?`,
        english: `What time is the ${stripLeadingArticle(match[1])}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "tl-who",
    regex: /^sino\s+(?:ang\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Quien el ${target.text}?`,
        english: `Who is the ${stripLeadingArticle(match[1])}?`,
      };
    },
  },
  {
    id: "tl-what",
    regex: /^ano\s+(?:ang\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Cosa el ${target.text}?`,
        english: `What is the ${stripLeadingArticle(match[1])}?`,
      };
    },
  },
];

const ENGLISH_PATTERNS: PhrasePattern[] = [
  {
    id: "en-where-can",
    regex: /^where\s+can\s+i\s+(.+)$/,
    run: (match) => {
      const target = translateVerbPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Donde puede yo ${target.text}?`,
        english: `Where can I ${match[1]}?`,
      };
    },
  },
  {
    id: "en-where",
    regex: /^where(?:'s|\s+is)\s+(?:the\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Donde el ${target.text}?`,
        english: `Where is the ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-how-much",
    regex: /^how\s+much\s+(?:is|for|does)\s+(?:the\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `De cuanto el ${target.text}?`,
        english: `How much is the ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-want-go",
    regex: /^i\s+want\s+to\s+go\s+to\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Quiere yo anda na ${target.text}.`,
        english: `I want to go to ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-want-buy",
    regex: /^i\s+want\s+to\s+buy\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Quiere yo compra ${target.text}.`,
        english: `I want to buy ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-want",
    regex: /^i\s+want\s+(?:to\s+)?(.+)$/,
    run: (match) => {
      const target = translateVerbPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Quiere yo ${target.text}.`,
        english: `I want ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-need",
    regex: /^i\s+need\s+(?:a\s+|an\s+)?(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Necesita yo ${target.text}.`,
        english: `I need ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-can",
    regex: /^can\s+i\s+(.+)$/,
    run: (match) => {
      const value = normalizeChavacanoText(match[1]);
      if (looksLikePriceRequest(value)) {
        return {
          chavacano: "Puede ba tu baja el precio?",
          english: "Can you lower the price?",
        };
      }
      if (looksLikeSwimming(value)) {
        const here = /\bhere\b/.test(value);
        return {
          chavacano: `Puede ba langoy${here ? " aqui" : ""}?`,
          english: `Can I swim${here ? " here" : ""}?`,
        };
      }
      const target = translateVerbPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Puede ba yo ${target.text}?`,
        english: `Can I ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-do-you-have",
    regex: /^do\s+you\s+have\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Tiene ba ustedes ${target.text}?`,
        english: `Do you have ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-do-you-accept",
    regex: /^do\s+you\s+accept\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Ta acepta ba ustedes ${target.text}?`,
        english: `Do you accept ${match[1]}?`,
      };
    },
  },
  {
    id: "en-is-there",
    regex: /^is\s+there\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Tiene ba ${target.text}?`,
        english: `Is there ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-take-me",
    regex: /^take\s+me\s+to\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Lleva conmigo na ${target.text}.`,
        english: `Take me to ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-how-get",
    regex: /^how\s+do\s+i\s+get\s+to\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Quelaya yo anda na ${target.text}?`,
        english: `How do I get to ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-what-time",
    regex: /^what\s+time\s+(?:is|does)\s+(?:the\s+)?(.+)$/,
    run: (match) => {
      const action = translatedTimeAction(normalizeChavacanoText(match[1]));
      if (action) {
        const target = translateNounPhrase(match[1]);
        return {
          chavacano: `Que hora ${action} el ${target.text}?`,
          english: `What time does the ${match[1]}?`,
        };
      }
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Que hora el ${target.text}?`,
        english: `What time is the ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-please",
    regex: /^please\s+(.+)$/,
    run: (match) => {
      const target = translateVerbPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Favor ${target.text}.`,
        english: `Please ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-allergic",
    regex: /^i(?:'m|\s+am)\s+allergic\s+to\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Tiene yo alergia na ${target.text}.`,
        english: `I'm allergic to ${match[1]}.`,
        note: "For allergies, also show the ingredient to your server.",
      };
    },
  },
  {
    id: "en-dont-eat",
    regex: /^i\s+don'?t\s+eat\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Hende yo ta come ${target.text}.`,
        english: `I don't eat ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-dont-understand",
    regex: /^i\s+don'?t\s+understand$/,
    run: () => ({
      chavacano: "Hende yo ta entende.",
      english: "I don't understand.",
    }),
  },
  {
    id: "en-lost",
    regex: /^i(?:'m|\s+am)\s+lost$/,
    run: () => ({
      chavacano: "Perdido yo.",
      english: "I'm lost.",
    }),
  },
  {
    id: "en-dont-want",
    regex: /^i\s+don'?t\s+want\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `No quiere yo con ${target.text}.`,
        english: `I don't want ${match[1]}.`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
  {
    id: "en-what-is",
    regex: /^what\s+is\s+(.+)$/,
    run: (match) => {
      const target = translateNounPhrase(match[1]);
      if (!target.translated) return null;
      return {
        chavacano: `Cosa el ${target.text}?`,
        english: `What is ${match[1]}?`,
        note: noteForUnknown(target.unknown),
      };
    },
  },
];

function findPhrase(
  value: string,
  sourceLanguage: ChavacanoSourceLanguage,
): ChavacanoPhrase | null {
  const keys = matchKeysForInput(value, sourceLanguage);
  for (const key of keys) {
    const phrase = PHRASE_INDEX[sourceLanguage].get(key);
    if (phrase) return phrase;
  }
  return null;
}

function phraseSearchText(phrase: ChavacanoPhrase): string {
  return normalizeChavacanoText(
    [
      phrase.tagalog,
      phrase.english,
      phrase.chavacano,
      phrase.pronunciation ?? "",
      ...(phrase.aliases ?? []),
    ].join(" "),
  );
}

function meaningfulTokens(value: string): string[] {
  return normalizeChavacanoText(value)
    .split(" ")
    .filter((token) => token.length > 2 && !FILLER_WORDS.has(token));
}

export function findRelatedChavacanoPhrases(
  input: string,
  sourceLanguage: ChavacanoSourceLanguage,
  limit = 3,
  excludeId?: string,
): ChavacanoPhrase[] {
  const tokens = meaningfulTokens(input);
  if (tokens.length === 0) return [];

  return CHAVACANO_PHRASES
    .filter((phrase) => phrase.id !== excludeId)
    .map((phrase) => {
      const haystack = phraseSearchText(phrase);
      const sourceText = normalizeChavacanoText(
        sourceLanguage === "Tagalog" ? phrase.tagalog : phrase.english,
      );
      const score = tokens.reduce(
        (total, token) =>
          total +
          (haystack.includes(token) ? 1 : 0) +
          (sourceText.includes(token) ? 1 : 0),
        0,
      );
      return { phrase, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const featuredDelta =
        Number(Boolean(b.phrase.featured)) - Number(Boolean(a.phrase.featured));
      if (featuredDelta !== 0) return featuredDelta;
      return (
        (CATEGORY_ORDER.get(a.phrase.category) ?? 0) -
        (CATEGORY_ORDER.get(b.phrase.category) ?? 0)
      );
    })
    .slice(0, limit)
    .map((entry) => entry.phrase);
}

function dictionaryTranslate(
  input: string,
): { text: string; translated: number; unknown: number } | null {
  const cleaned = input.replace(/[.,!?;:]+$/g, "").replace(/\s+/g, " ").trim();
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length === 0 || tokens.length > 14) return null;

  let translated = 0;
  let unknown = 0;

  const output = tokens.map((token) => {
    const tokenKey = normalizeChavacanoText(token);
    if (!tokenKey) return token;
    if (/^\d{1,2}$/.test(tokenKey)) {
      translated += 1;
      return numberToSpanish(Number(tokenKey));
    }
    if (SMALL_NUMBER_WORDS[tokenKey]) {
      translated += 1;
      return SMALL_NUMBER_WORDS[tokenKey];
    }
    if (NOUNS[tokenKey]) {
      translated += 1;
      return NOUNS[tokenKey];
    }
    if (VERB_MAP[tokenKey]) {
      translated += 1;
      return VERB_MAP[tokenKey];
    }
    if (FUNCTION_WORDS[tokenKey] !== undefined) {
      translated += 1;
      return FUNCTION_WORDS[tokenKey];
    }
    const number = Number(tokenKey);
    if (Number.isFinite(number) && number >= 0 && number <= 100) {
      translated += 1;
      return numberToSpanish(number);
    }
    if (POLITE_WORDS.has(tokenKey)) {
      translated += 1;
      return "";
    }
    if (SMALL_WORDS.has(tokenKey)) {
      return token;
    }
    unknown += 1;
    return token;
  });

  const text = output.filter(Boolean).join(" ").trim();
  if (!text || translated === 0) return null;
  const mostlyUnknown =
    tokens.length > 1 && (translated < 2 || translated < unknown);
  if (mostlyUnknown) return null;
  return { text, translated, unknown };
}

export function translateToChavacano(
  input: string,
  sourceLanguage: ChavacanoSourceLanguage,
): ChavacanoTranslation {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      input: trimmed,
      sourceLanguage,
      chavacano: "",
      confidence: "low",
      method: "none",
      alternatives: [],
      note: "Type or say a travel phrase to translate.",
    };
  }

  const exact = findPhrase(trimmed, sourceLanguage);
  if (exact) {
    return {
      input: trimmed,
      sourceLanguage,
      chavacano: exact.chavacano,
      english: exact.english,
      pronunciation: exact.pronunciation,
      confidence: "high",
      method: "curated",
      phraseId: exact.id,
      note: exact.note,
      alternatives: findRelatedChavacanoPhrases(
        trimmed,
        sourceLanguage,
        3,
        exact.id,
      ),
    };
  }

  const otherLanguage: ChavacanoSourceLanguage =
    sourceLanguage === "Tagalog" ? "English" : "Tagalog";
  const crossLanguage = findPhrase(trimmed, otherLanguage);
  if (crossLanguage) {
    return {
      input: trimmed,
      sourceLanguage,
      chavacano: crossLanguage.chavacano,
      english: crossLanguage.english,
      pronunciation: crossLanguage.pronunciation,
      confidence: "high",
      method: "curated",
      phraseId: crossLanguage.id,
      note:
        crossLanguage.note ??
        `Matched the ${otherLanguage} phrasebook card for this phrase.`,
      alternatives: findRelatedChavacanoPhrases(
        trimmed,
        sourceLanguage,
        3,
        crossLanguage.id,
      ),
    };
  }

  const normalized = normalizeChavacanoText(trimmed);
  const patterns =
    sourceLanguage === "Tagalog" ? TAGALOG_PATTERNS : ENGLISH_PATTERNS;
  for (const pattern of patterns) {
    const match = normalized.match(pattern.regex);
    if (!match) continue;
    const result = pattern.run(match);
    if (!result) continue;
    return {
      input: trimmed,
      sourceLanguage,
      chavacano: finish(result.chavacano),
      english: result.english,
      confidence: "medium",
      method: "pattern",
      note:
        result.note ??
        "Pattern-based draft from Crabby's offline phrase engine. Keep it short and confirm details with a local.",
      alternatives: findRelatedChavacanoPhrases(trimmed, sourceLanguage, 3),
    };
  }

  const dictionary = dictionaryTranslate(trimmed);
  if (dictionary) {
    return {
      input: trimmed,
      sourceLanguage,
      chavacano: finish(dictionary.text),
      confidence: "low",
      method: "dictionary",
      note:
        "Best-effort word-by-word draft. Chavacano word order can differ — use a curated card or ask a local to confirm.",
      alternatives: findRelatedChavacanoPhrases(trimmed, sourceLanguage, 3),
    };
  }

  return {
    input: trimmed,
    sourceLanguage,
    chavacano: "",
    confidence: "low",
    method: "none",
    note:
      "Crabby does not have this sentence offline yet. Try a shorter phrase, tap a curated card, or use AI assist if it is available.",
    alternatives: findRelatedChavacanoPhrases(trimmed, sourceLanguage, 3),
  };
}

export function searchChavacanoPhrases(
  query: string,
  category: ChavacanoCategory | "all" = "all",
): ChavacanoPhrase[] {
  const tokens = normalizeChavacanoText(query)
    .split(" ")
    .filter((token) => token.length > 0);

  return CHAVACANO_PHRASES.filter(
    (phrase) => category === "all" || phrase.category === category,
  ).filter((phrase) => {
    if (tokens.length === 0) return true;
    const haystack = phraseSearchText(phrase);
    return tokens.every((token) => haystack.includes(token));
  });
}

export function getChavacanoPhraseById(id: string): ChavacanoPhrase | null {
  return CHAVACANO_PHRASES.find((phrase) => phrase.id === id) ?? null;
}

export function countPhrasesByCategory(): Record<ChavacanoCategory, number> {
  const counts = Object.fromEntries(
    CHAVACANO_CATEGORIES.map((category) => [category.id, 0]),
  ) as Record<ChavacanoCategory, number>;

  for (const phrase of CHAVACANO_PHRASES) {
    counts[phrase.category] += 1;
  }

  return counts;
}
