"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Copy,
  Link2,
  Printer,
  QrCode,
  Share2,
  Smartphone,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buildShareUrl } from "@/lib/share-trip";
import { formatPHP, getBudgetTotals } from "@/lib/utils";
import type { ItineraryItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

interface ShareTripDialogProps {
  prefs: TripPreferences;
  itinerary: ItineraryItem[];
  sharePayload: string;
}

type Feedback = {
  tone: "success" | "error";
  message: string;
};

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy copy path.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-1000px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function ShareTripDialog({
  prefs,
  itinerary,
  sharePayload,
}: ShareTripDialogProps) {
  const [open, setOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const { totalGroupBudget, perPersonBudget } = getBudgetTotals(prefs);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const handleOpen = () => {
    setCanNativeShare(
      typeof navigator !== "undefined" &&
        typeof navigator.share === "function",
    );
    setFeedback(null);
    setShareUrl(buildShareUrl(sharePayload));
    setOpen(true);
  };

  const handleCopy = async () => {
    const copied = await copyText(shareUrl);
    setFeedback(
      copied
        ? { tone: "success", message: "Share link copied!" }
        : {
            tone: "error",
            message: "Could not copy automatically. Select the link above.",
          },
    );
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) {
      await handleCopy();
      return;
    }

    try {
      await navigator.share({
        title: "My CRABBY Zamboanga trip",
        text: `Check out my ${prefs.durationDays}-day Zamboanga plan — ${itinerary.length} stops within ${formatPHP(totalGroupBudget)}.`,
        url: shareUrl,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setFeedback({
        tone: "error",
        message: "Sharing was unavailable. Copy the link instead.",
      });
    }
  };

  const handlePrint = () => {
    setOpen(false);
    window.setTimeout(() => window.print(), 180);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        onClick={handleOpen}
        className="h-10 rounded-xl bg-crabby-red px-4 text-sm font-bold text-white shadow-sm hover:bg-crabby-red/90"
      >
        <Share2 className="mr-1.5 h-4 w-4" />
        Share &amp; Export
      </Button>

      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-xl print:hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-extrabold text-crabby-black">
            <Share2 className="h-5 w-5 text-crabby-red" />
            Share your Zamboanga trip
          </DialogTitle>
          <DialogDescription>
            Anyone with this link gets the same stops, budget, and safety notes.
            No account needed.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border border-border bg-crabby-cream/40 p-3 text-xs font-semibold text-crabby-black">
          {prefs.durationDays} day{prefs.durationDays > 1 ? "s" : ""} ·{" "}
          {prefs.travelers} traveler{prefs.travelers > 1 ? "s" : ""} ·{" "}
          {itinerary.length} stop{itinerary.length === 1 ? "" : "s"} ·{" "}
          {formatPHP(totalGroupBudget)} total ({formatPHP(perPersonBudget)}/pax)
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="share-trip-link"
              className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-crabby-black uppercase"
            >
              <Link2 className="h-3.5 w-3.5 text-crabby-red" />
              Share link
            </label>
            <div className="flex gap-2">
              <input
                id="share-trip-link"
                readOnly
                value={shareUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-muted/30 px-2.5 font-mono text-[11px] text-crabby-black"
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleCopy}
                className="h-9 shrink-0 px-3 text-xs font-bold"
              >
                <Copy className="mr-1 h-3.5 w-3.5" />
                Copy
              </Button>
            </div>
            <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
              <Smartphone className="mt-0.5 h-3 w-3 shrink-0 text-crabby-green" />
              The link contains your trip settings, including dietary notes.
              Anyone who opens it can view them.
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-white p-2.5">
            {shareUrl ? (
              <QRCodeSVG
                value={shareUrl}
                size={160}
                level="M"
                marginSize={3}
                bgColor="#FFFFFF"
                fgColor="#171717"
                title="QR code for this CRABBY trip"
              />
            ) : (
              <div className="flex h-[160px] w-[160px] items-center justify-center rounded-lg bg-muted/30">
                <QrCode className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            <span className="mt-1 text-[10px] font-bold tracking-wide text-muted-foreground uppercase">
              Scan to open
            </span>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {canNativeShare ? (
            <Button
              type="button"
              onClick={handleNativeShare}
              className="h-10 bg-crabby-red text-sm font-bold text-white hover:bg-crabby-red/90"
            >
              <Share2 className="mr-1.5 h-4 w-4" />
              Share via device
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleCopy}
              className="h-10 bg-crabby-red text-sm font-bold text-white hover:bg-crabby-red/90"
            >
              <Copy className="mr-1.5 h-4 w-4" />
              Copy link
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handlePrint}
            className="h-10 text-sm font-bold"
          >
            <Printer className="mr-1.5 h-4 w-4 text-crabby-red" />
            Print / Save as PDF
          </Button>
        </div>

        <p className="rounded-xl border border-border bg-muted/25 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
          Tip: “Print / Save as PDF” creates a pocket itinerary with every stop,
          transit note, budget line, and the QR code.
        </p>

        {feedback && (
          <p
            role="status"
            className={
              feedback.tone === "success"
                ? "flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800"
                : "flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-800"
            }
          >
            {feedback.tone === "success" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {feedback.message}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
