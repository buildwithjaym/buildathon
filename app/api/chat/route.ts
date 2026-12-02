import type { NextRequest } from "next/server";
import { generateCrabbyChatResponse } from "@/lib/crabby-chat";
import type { BudgetSummary, ItineraryItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

interface ChatRequestBody {
  message?: string;
  prefs?: TripPreferences | null;
  itinerary?: ItineraryItem[];
  budget?: BudgetSummary | null;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatRequestBody;
    const message = (body.message ?? "").trim();

    if (!message) {
      return Response.json(
        { error: "Please enter a travel question for Crabby." },
        { status: 400 },
      );
    }

    const baseReply = generateCrabbyChatResponse({
      message,
      prefs: body.prefs,
      itinerary: body.itinerary,
      budget: body.budget,
    });

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const stopSummary =
          baseReply.stops.length > 0
            ? baseReply.stops
                .map(
                  (s) =>
                    `Stop ${s.stopNumber} (${s.slot}): ${s.name} — Est. ₱${s.estimatedGroupCost} group (${s.transitHint})`,
                )
                .join("\n")
            : "No specific stops attached.";

        const llmRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(4500),
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `You are Crabby, a friendly, concise Zamboanga City budget travel buddy (Philippines). Rewrite/enhance this grounded answer in 2-3 warm sentences without inventing new prices or places.\n\nUser question: ${message}\nGrounded facts: ${baseReply.text}\nStops:\n${stopSummary}`,
                    },
                  ],
                },
              ],
              generationConfig: { maxOutputTokens: 180, temperature: 0.4 },
            }),
          },
        );

        if (llmRes.ok) {
          const data = (await llmRes.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (aiText) {
            return Response.json({
              ...baseReply,
              text: aiText,
              modeLabel: "Crabby Gemini AI",
            });
          }
        }
      } catch {
        // Gracefully fall back to deterministic Zamboanga engine
      }
    }

    return Response.json(baseReply);
  } catch {
    return Response.json(
      { error: "Crabby could not process that request. Please try again." },
      { status: 500 },
    );
  }
}
