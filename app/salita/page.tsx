import type { Metadata } from "next";
import { Languages, Mic, ShieldCheck, Sparkles } from "lucide-react";
import { CrabbyAssistant } from "@/components/brand/crabby-assistant";
import { ChavacanoTranslator } from "@/components/translate/chavacano-translator";
import { Badge } from "@/components/ui/badge";
import { CHAVACANO_PHRASES } from "@/lib/chavacano";

export const metadata: Metadata = {
  title: "Chavacano Live Translator — CRABBY",
  description:
    "Speak Tagalog or English and translate live into Zamboanga Chavacano. Includes a curated offline phrasebook, spoken output, and a show-to-local screen.",
};

export default function SalitaPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="w-fit bg-crabby-cream text-crabby-black">
            <Languages className="mr-1 h-3.5 w-3.5 text-crabby-red" />
            Chavacano Live Translator
          </Badge>
          <Badge
            variant="outline"
            className="border-crabby-green/40 bg-white text-crabby-green"
          >
            {CHAVACANO_PHRASES.length} curated phrases
          </Badge>
          <Badge
            variant="outline"
            className="border-border bg-white text-muted-foreground"
          >
            No login
          </Badge>
        </div>

        <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-crabby-black sm:text-4xl lg:text-5xl">
          Talk to Zamboanga in{" "}
          <span className="text-crabby-red">Chavacano.</span>
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Speak Tagalog or English and Crabby turns it into Zamboangueño
          Chavacano, speaks it aloud, and opens a big “show to a local” screen.
          The curated phrasebook still works when the island signal does not.
        </p>

        <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-semibold text-crabby-black">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1">
            <Mic className="h-3.5 w-3.5 text-crabby-red" />
            Live speech in
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1">
            <Sparkles className="h-3.5 w-3.5 text-crabby-green" />
            Chavacano out
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-2.5 py-1">
            <ShieldCheck className="h-3.5 w-3.5 text-crabby-green" />
            Offline-safe phrasebook
          </span>
        </div>
      </div>

      <ChavacanoTranslator />
      <CrabbyAssistant />
    </div>
  );
}
