"use client";

import { useEffect } from "react";
import { Volume2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ShowToLocalProps {
  open: boolean;
  phrase: string;
  pronunciation?: string;
  sourceText?: string;
  onClose: () => void;
  onSpeak: () => void;
}

export function ShowToLocal({
  open,
  phrase,
  pronunciation,
  sourceText,
  onClose,
  onSpeak,
}: ShowToLocalProps) {
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="show-to-local-phrase"
      className="fixed inset-0 z-[70] flex flex-col bg-crabby-black/96 text-white backdrop-blur-sm animate-in fade-in-0 duration-200 print:hidden"
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-8 sm:pt-6">
        <div className="flex items-center gap-2">
          <Badge className="bg-crabby-red text-white">Chavacano</Badge>
          <p className="text-xs font-medium text-white/60 sm:text-sm">
            Show this screen to a local
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          onClick={onClose}
          aria-label="Close the show-to-local screen"
          className="text-white hover:bg-white/10"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center sm:px-10">
        <button
          type="button"
          onClick={onSpeak}
          className="max-w-5xl rounded-3xl px-2 py-3 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance transition-transform active:scale-[0.99] sm:text-6xl lg:text-7xl"
        >
          {phrase}
        </button>
        {pronunciation ? (
          <p className="mt-5 text-base font-medium text-white/55 sm:text-lg">
            {pronunciation}
          </p>
        ) : null}
        {sourceText ? (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/40 sm:text-base">
            {sourceText}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col items-center gap-3 px-6 pb-8 sm:pb-10">
        <Button
          type="button"
          size="lg"
          onClick={onSpeak}
          className="h-12 gap-2 rounded-xl bg-white px-6 text-base font-bold text-crabby-black hover:bg-white/90"
        >
          <Volume2 className="h-5 w-5" />
          Play again
        </Button>
        <p className="text-xs text-white/40">
          Tap the phrase to replay · Press Esc to close
        </p>
      </div>
    </div>
  );
}
