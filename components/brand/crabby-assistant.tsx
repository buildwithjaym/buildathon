"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  MapPin,
  Navigation,
  Plus,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { CrabbyMascot } from "@/components/brand/crabby-mascot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  generateCrabbyChatResponse,
  type ChatStopSuggestion,
  type CrabbyChatReply,
} from "@/lib/crabby-chat";
import { generateContextualTips } from "@/lib/travel-tips";
import { cn, formatPHP } from "@/lib/utils";
import type { BudgetSummary, ItineraryItem } from "@/types/recommendation";
import type { TripPreferences } from "@/types/trip";

interface CrabbyAssistantProps {
  prefs?: TripPreferences | null;
  itinerary?: ItineraryItem[];
  budget?: BudgetSummary | null;
  selectedDestinationId?: string | null;
  onAddStop?: (stop: ChatStopSuggestion) => void;
  onViewOnMap?: (destinationId: string) => void;
  className?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  stops?: ChatStopSuggestion[];
  totalGroupEstimate?: number;
  totalPerPersonEstimate?: number;
  followUpPrompts?: string[];
  modeLabel?: string;
}

const DEFAULT_PROMPTS = [
  "Plan Stop 1 → Stop 2 → Stop 3 for me",
  "Best beach + food route under ₱2,000",
  "Safe food for shellfish allergy",
  "How do I get to Merloquet Falls?",
];

export function CrabbyAssistant({
  prefs,
  itinerary,
  budget,
  selectedDestinationId,
  onAddStop,
  onViewOnMap,
  className,
}: CrabbyAssistantProps) {
  const [open, setOpen] = useState(false);
  const [panelMode, setPanelMode] = useState<"chat" | "tips">("chat");
  const [tipIndex, setTipIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const nextMsgIdRef = useRef(1);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const hasItinerary = (itinerary?.length ?? 0) > 0;
    return [
      {
        id: "welcome-1",
        role: "assistant",
        text: hasItinerary
          ? "¡Bienvenidos! I see your Zamboanga itinerary is ready. Ask me to explain your stops, suggest a new Stop 1 → Stop 2 → Stop 3 route, or trim your budget!"
          : "¡Bienvenidos! I'm Crabby AI, your Zamboanga travel buddy. Ask me for a Stop 1 → Stop 2 → Stop 3 plan, boat & jeepney splits, or allergy-safe eats!",
        modeLabel: "Crabby AI",
        followUpPrompts: hasItinerary
          ? [
              "Explain my current stops",
              "How can I save money on this plan?",
              "Best beach + food route",
            ]
          : DEFAULT_PROMPTS,
      },
    ];
  });

  const tips = useMemo(
    () =>
      generateContextualTips({
        prefs,
        itinerary,
        budget,
        selectedDestinationId,
      }),
    [prefs, itinerary, budget, selectedDestinationId],
  );

  const safeIndex = tipIndex % Math.max(1, tips.length);
  const currentTip = tips[safeIndex];

  useEffect(() => {
    if (open && panelMode === "chat") {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isThinking, open, panelMode]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isThinking) return;

    const userId = `u-${nextMsgIdRef.current++}`;
    const userMsg: ChatMessage = {
      id: userId,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsThinking(true);

    let reply: CrabbyChatReply | null = null;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          prefs,
          itinerary,
          budget,
        }),
      });
      if (res.ok) {
        reply = (await res.json()) as CrabbyChatReply;
      }
    } catch {
      // Fallback to local engine below
    }

    if (!reply) {
      reply = generateCrabbyChatResponse({
        message: trimmed,
        prefs,
        itinerary,
        budget,
      });
    }

    // Small natural pause so the thinking animation feels smooth
    window.setTimeout(() => {
      const assistantId = `a-${nextMsgIdRef.current++}`;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: "assistant",
          text: reply.text,
          stops: reply.stops,
          totalGroupEstimate: reply.totalGroupEstimate,
          totalPerPersonEstimate: reply.totalPerPersonEstimate,
          followUpPrompts: reply.followUpPrompts,
          modeLabel: reply.modeLabel,
        },
      ]);
      setIsThinking(false);
    }, 380);
  };

  const handleAddStopClick = (stop: ChatStopSuggestion) => {
    if (!onAddStop) return;
    onAddStop(stop);
    setAddedIds((prev) => ({ ...prev, [stop.destinationId]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [stop.destinationId]: false }));
    }, 1600);
  };

  return (
    <div
      className={cn(
        "fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2",
        className,
      )}
    >
      {open && (
        <div
          role="dialog"
          aria-label="Crabby AI travel assistant"
          className="flex h-[min(560px,calc(100vh-7rem))] w-[min(390px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-2xl animate-in fade-in-0 slide-in-from-bottom-3 duration-200"
        >
          {/* Header */}
          <div className="border-b border-border bg-gradient-to-r from-crabby-cream/85 via-white to-crabby-cream/55 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <CrabbyMascot size="xs" animate />
                  <span
                    className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-crabby-green"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-extrabold text-crabby-black">
                      Crabby AI Buddy
                    </p>
                    <Badge className="bg-crabby-red px-1.5 py-0 text-[10px] font-bold text-white">
                      LIVE
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Stop-by-stop Zamboanga planner
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Crabby AI"
                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Mode Switcher: AI Chat vs Quick Tips */}
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-xl bg-muted/60 p-1">
              <button
                type="button"
                onClick={() => setPanelMode("chat")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition-all",
                  panelMode === "chat"
                    ? "bg-white text-crabby-red shadow-xs"
                    : "text-muted-foreground hover:text-crabby-black",
                )}
              >
                <Bot className="h-3.5 w-3.5" />
                AI Chat
              </button>
              <button
                type="button"
                onClick={() => setPanelMode("tips")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition-all",
                  panelMode === "tips"
                    ? "bg-white text-crabby-green shadow-xs"
                    : "text-muted-foreground hover:text-crabby-black",
                )}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                Smart Tips ({tips.length})
              </button>
            </div>
          </div>

          {panelMode === "tips" && currentTip ? (
            <div className="flex flex-1 flex-col justify-between p-4">
              <div className="space-y-3">
                <Badge className="bg-crabby-cream text-crabby-black">
                  {currentTip.category.toUpperCase()} TIP
                </Badge>
                <h3 className="text-base font-extrabold text-crabby-black">
                  {currentTip.title}
                </h3>
                <p className="rounded-2xl border border-border bg-crabby-cream/45 p-4 text-xs leading-relaxed text-crabby-black">
                  {currentTip.message}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="text-[11px] text-muted-foreground">
                  Tip {safeIndex + 1} of {tips.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() =>
                      setTipIndex((i) => (i - 1 + tips.length) % tips.length)
                    }
                    aria-label="Previous tip"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() => setTipIndex((i) => (i + 1) % tips.length)}
                    aria-label="Next tip"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Messages Area */}
              <div className="flex-1 space-y-3.5 overflow-y-auto bg-muted/20 p-3.5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-2",
                      msg.role === "user" ? "items-end" : "items-start",
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs",
                        msg.role === "user"
                          ? "rounded-br-sm bg-crabby-red font-medium text-white"
                          : "rounded-bl-sm border border-border bg-white text-crabby-black",
                      )}
                    >
                      {msg.role === "assistant" && msg.modeLabel && (
                        <p className="mb-1 flex items-center gap-1 text-[10px] font-bold tracking-wide text-crabby-green uppercase">
                          <Sparkles className="h-3 w-3" />
                          {msg.modeLabel}
                        </p>
                      )}
                      <p>{msg.text}</p>
                    </div>

                    {/* Animated Stop 1 -> Stop 2 -> Stop 3 Cards inside Chat */}
                    {msg.stops && msg.stops.length > 0 && (
                      <div className="w-full space-y-1.5 pl-1">
                        {msg.stops.map((stop, idx) => (
                          <div
                            key={`${msg.id}-${stop.destinationId}-${stop.stopNumber}`}
                            style={{ animationDelay: `${idx * 130}ms` }}
                            className="animate-stop-reveal relative"
                          >
                            {idx < msg.stops!.length - 1 && (
                              <div
                                aria-hidden="true"
                                className="animate-route-flow-y absolute top-8 bottom-[-10px] left-[15px] w-[2px] opacity-55"
                              />
                            )}
                            <div className="relative flex items-start gap-2.5 rounded-2xl border border-border bg-white p-2.5 shadow-2xs transition-colors hover:border-crabby-red/40">
                              <span className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-crabby-red text-[11px] font-extrabold text-white shadow-xs">
                                {stop.stopNumber}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-extrabold tracking-wide text-crabby-red uppercase">
                                    Stop {stop.stopNumber} • {stop.slot}
                                  </span>
                                  <span className="font-mono text-[11px] font-extrabold text-crabby-black">
                                    {stop.estimatedGroupCost === 0
                                      ? "Free"
                                      : formatPHP(stop.estimatedGroupCost)}
                                  </span>
                                </div>
                                <p className="truncate text-xs font-bold text-crabby-black">
                                  {stop.name}
                                </p>
                                <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-muted-foreground">
                                  <MapPin className="h-3 w-3 shrink-0 text-crabby-green" />
                                  {stop.transitHint}
                                </p>

                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {onAddStop ? (
                                    <button
                                      type="button"
                                      onClick={() => handleAddStopClick(stop)}
                                      className="inline-flex items-center gap-1 rounded-lg bg-crabby-red/10 px-2 py-1 text-[10px] font-bold text-crabby-red transition-colors hover:bg-crabby-red hover:text-white"
                                    >
                                      <Plus className="h-3 w-3" />
                                      {addedIds[stop.destinationId]
                                        ? "Added!"
                                        : "Add to Itinerary"}
                                    </button>
                                  ) : (
                                    <Link
                                      href="/plan"
                                      className="inline-flex items-center gap-1 rounded-lg bg-crabby-cream px-2 py-1 text-[10px] font-bold text-crabby-black hover:bg-crabby-cream/80"
                                    >
                                      <Sparkles className="h-3 w-3 text-crabby-red" />
                                      Plan This
                                    </Link>
                                  )}
                                  {onViewOnMap && (
                                    <button
                                      type="button"
                                      onClick={() => onViewOnMap(stop.destinationId)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1 text-[10px] font-semibold text-crabby-black hover:bg-muted"
                                    >
                                      <Navigation className="h-3 w-3 text-crabby-green" />
                                      Map
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        {typeof msg.totalGroupEstimate === "number" && (
                          <div className="flex items-center justify-between rounded-xl bg-crabby-cream/70 px-3 py-1.5 text-[11px] font-bold text-crabby-black">
                            <span>Route Estimate ({msg.stops.length} stops)</span>
                            <span className="font-mono text-crabby-red">
                              {formatPHP(msg.totalGroupEstimate)}
                              {typeof msg.totalPerPersonEstimate === "number"
                                ? ` (${formatPHP(msg.totalPerPersonEstimate)}/pax)`
                                : ""}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Follow-up prompt chips */}
                    {msg.role === "assistant" &&
                      msg.followUpPrompts &&
                      msg.followUpPrompts.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {msg.followUpPrompts.map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => sendMessage(prompt)}
                              className="rounded-full border border-crabby-red/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-crabby-black transition-all hover:border-crabby-red hover:bg-crabby-cream/60"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                ))}

                {isThinking && (
                  <div className="flex items-center gap-2 rounded-2xl border border-border bg-white px-3.5 py-2.5 text-xs text-muted-foreground shadow-2xs w-fit">
                    <span className="font-semibold text-crabby-black">
                      Crabby is mapping stops
                    </span>
                    <span className="flex gap-1">
                      <span className="animate-chat-dot h-1.5 w-1.5 rounded-full bg-crabby-red" />
                      <span
                        className="animate-chat-dot h-1.5 w-1.5 rounded-full bg-crabby-red"
                        style={{ animationDelay: "160ms" }}
                      />
                      <span
                        className="animate-chat-dot h-1.5 w-1.5 rounded-full bg-crabby-red"
                        style={{ animationDelay: "320ms" }}
                      />
                    </span>
                  </div>
                )}

                <div ref={scrollEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(inputValue);
                }}
                className="flex items-center gap-2 border-t border-border bg-white p-3"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask e.g. 'Stop 1 to 3 under ₱1,500'..."
                  aria-label="Ask Crabby AI a travel question"
                  className="h-9 flex-1 rounded-xl border border-input bg-muted/30 px-3 text-xs text-foreground outline-none transition-colors focus:border-crabby-red focus:bg-white"
                />
                <Button
                  type="submit"
                  size="icon-sm"
                  disabled={!inputValue.trim() || isThinking}
                  aria-label="Send message to Crabby AI"
                  className="h-9 w-9 shrink-0 rounded-xl bg-crabby-red text-white hover:bg-crabby-red/90"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="group flex items-center gap-2 rounded-full border border-crabby-red/30 bg-white py-1.5 pr-4 pl-2 shadow-lg transition-all hover:border-crabby-red hover:shadow-xl focus-visible:ring-2 focus-visible:ring-crabby-red"
        aria-expanded={open}
        aria-label="Toggle Crabby AI travel assistant"
      >
        <div className="relative">
          <CrabbyMascot
            size="xs"
            className="transition-transform group-hover:scale-105"
          />
          <span
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-crabby-green ring-2 ring-white animate-pulse"
            aria-hidden="true"
          />
        </div>
        <span className="flex items-center gap-1.5 text-xs font-bold text-crabby-black">
          <Sparkles className="h-3.5 w-3.5 text-crabby-red" />
          Ask Crabby AI
        </span>
      </button>
    </div>
  );
}
