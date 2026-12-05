import type { NextRequest } from "next/server";
import { translateToChavacano } from "@/lib/chavacano";
import type { ChavacanoSourceLanguage } from "@/types/chavacano";

const MAX_TEXT_LENGTH = 280;
const GEMINI_MODEL = "gemini-2.0-flash";

interface TranslateRequestBody {
  text?: string;
  sourceLanguage?: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

interface AiTranslation {
  chavacano?: unknown;
  english?: unknown;
  pronunciation?: unknown;
  note?: unknown;
}

function isSourceLanguage(value: unknown): value is ChavacanoSourceLanguage {
  return value === "Tagalog" || value === "English";
}

function cleanText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.replace(/\s+/g, " ").trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, maxLength);
}

function parseAiJson(raw: string): AiTranslation | null {
  const withoutFences = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    const parsed = JSON.parse(withoutFences) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed as AiTranslation;
  } catch {
    return null;
  }
}

export async function GET() {
  return Response.json({
    aiAvailable: Boolean(process.env.GEMINI_API_KEY),
    offlineEngine: true,
    maxLength: MAX_TEXT_LENGTH,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as TranslateRequestBody;
    const text = (body.text ?? "").trim();

    if (!text) {
      return Response.json(
        { error: "Please type or say a phrase to translate." },
        { status: 400 },
      );
    }

    if (text.length > MAX_TEXT_LENGTH) {
      return Response.json(
        {
          error: `Please keep the phrase under ${MAX_TEXT_LENGTH} characters.`,
        },
        { status: 400 },
      );
    }

    const sourceLanguage = isSourceLanguage(body.sourceLanguage)
      ? body.sourceLanguage
      : "Tagalog";
    const base = translateToChavacano(text, sourceLanguage);
    const geminiKey = process.env.GEMINI_API_KEY;

    if (!geminiKey) {
      return Response.json({
        ...base,
        aiAvailable: false,
        aiAssisted: false,
      });
    }

    try {
      const prompt = [
        "You are a careful Zamboanga Chavacano translator for a travel app.",
        `Translate this traveler sentence from ${sourceLanguage} into natural Zamboangueño Chavacano.`,
        "Rules:",
        "- Use common, polite, everyday Chavacano as spoken in Zamboanga City.",
        "- Keep it short and speakable. Do not translate proper nouns such as Sta. Cruz, Once Islas, Merloquet, or people's names.",
        "- If the sentence is medical, legal, safety-critical, or ambiguous, give the closest safe phrasing and explain the limitation in the note.",
        "- Never invent prices, schedules, or places.",
        "- Return JSON only with exactly these keys: chavacano, english, pronunciation, note.",
        "- pronunciation should be a simple respelling an English speaker can read.",
        "",
        `Sentence (${sourceLanguage}): ${text}`,
        `Offline phrasebook draft (may be imperfect): ${base.chavacano || "(no draft)"}`,
      ].join("\n");

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(7000),
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 320,
              responseMimeType: "application/json",
            },
          }),
        },
      );

      if (!response.ok) throw new Error("Gemini request failed");

      const data = (await response.json()) as GeminiResponse;
      const raw = data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("")
        .trim();
      if (!raw) throw new Error("Gemini returned an empty response");

      const parsed = parseAiJson(raw);
      const chavacano = cleanText(parsed?.chavacano, 240);
      if (!chavacano) throw new Error("Gemini returned no translation");

      return Response.json({
        ...base,
        chavacano,
        english: cleanText(parsed?.english, 240) ?? base.english,
        pronunciation:
          cleanText(parsed?.pronunciation, 140) ?? base.pronunciation,
        note:
          cleanText(parsed?.note, 220) ??
          "AI-assisted draft. Confirm important details with a local.",
        confidence: "medium",
        method: "ai",
        aiAvailable: true,
        aiAssisted: true,
      });
    } catch {
      return Response.json({
        ...base,
        aiAvailable: true,
        aiAssisted: false,
        note:
          base.note ??
          "Crabby AI is unavailable right now, so this is the offline phrase draft.",
      });
    }
  } catch {
    return Response.json(
      { error: "Crabby could not translate that phrase. Please try again." },
      { status: 500 },
    );
  }
}
