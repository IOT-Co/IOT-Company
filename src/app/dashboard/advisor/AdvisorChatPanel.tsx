"use client";

import type { ChatMessage, SensorRecommendation } from "@/lib/advisor/types";
import { MarkdownText } from "@/components/ui/MarkdownText";
import {
  ArrowRight,
  BotMessageSquare,
  Building2,
  Droplets,
  ExternalLink,
  Factory,
  Mountain,
  Send,
  Ship,
  ShoppingCart,
  Trash2,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Scenario cards
// ---------------------------------------------------------------------------

const SCENARIOS = [
  {
    icon: Droplets,
    label: "Dam & Embankment",
    desc: "Pore pressure · seepage · slope stability",
    color: "text-blue-400 bg-blue-500/8 border-blue-500/20 group-hover:border-blue-500/40",
    message:
      "I need to plan a monitoring program for a dam embankment. Primary concerns are pore pressure, seepage control, and slope stability during and after construction. The site is saturated with limited grid power.",
  },
  {
    icon: Building2,
    label: "Bridge & Structural",
    desc: "Strain · tilt · load testing · fatigue",
    color: "text-violet-400 bg-violet-500/8 border-violet-500/20 group-hover:border-violet-500/40",
    message:
      "We're monitoring an existing prestressed concrete bridge. We need strain gauges for load testing and tiltmeters on the piers. The project includes commissioning tests and long-term structural health monitoring.",
  },
  {
    icon: Mountain,
    label: "Slope & Landslide",
    desc: "Lateral displacement · inclinometers",
    color: "text-amber-900 bg-amber-500/10 border-amber-500/25 group-hover:border-amber-500/45",
    message:
      "I'm working on a slope stability monitoring program for a highway cut slope. Main risk is lateral displacement and potential landslide. We need inclinometers and piezometers for groundwater tracking.",
  },
  {
    icon: Waves,
    label: "Retaining Wall & Excavation",
    desc: "Deflection · ground movement · pore pressure",
    color: "text-cyan-400 bg-cyan-500/8 border-cyan-500/20 group-hover:border-cyan-500/40",
    message:
      "Deep urban excavation next to existing buildings. We need to monitor lateral deflection of the retaining wall, ground settlement, and pore pressure. Real-time alerts required due to proximity to infrastructure.",
  },
  {
    icon: Ship,
    label: "Marine & Offshore",
    desc: "Tilt · scour · submerged sensors",
    color: "text-emerald-900 bg-emerald-500/10 border-emerald-500/25 group-hover:border-emerald-500/45",
    message:
      "Offshore platform monitoring. We need tiltmeters on the jacket structure, piezometers for scour monitoring, and a wireless telemetry system. The site has no wired connectivity.",
  },
  {
    icon: Factory,
    label: "Industrial & Mining",
    desc: "Tailings · subsidence · strain",
    color: "text-orange-400 bg-orange-500/8 border-orange-500/20 group-hover:border-orange-500/40",
    message:
      "Tailings dam and underground mining operation. We need to monitor ground subsidence, wall deflection in the open pit, and pore pressure in the tailings facility. Remote site — solar powered with LTE.",
  },
] as const;

// ---------------------------------------------------------------------------
// Quick chips
// ---------------------------------------------------------------------------

const QUICK_ACTIONS = [
  "What sensors do I need?",
  "How many sensors?",
  "Wireless or wired?",
  "Generate proposal summary",
  "What am I missing?",
  "Summarize my program's dashboard insights",
  "Given current alerts, what should I monitor first?",
] as const;

// ---------------------------------------------------------------------------
// Product recommendation mapping
// ---------------------------------------------------------------------------

type ProductCard = {
  id: string;
  label: string;
  href: string;
  tagline: string;
};

const SENSOR_TO_PRODUCT: Record<string, ProductCard> = {
  Piezometer: {
    id: "piezometer",
    label: "Piezometer",
    href: "/products/piezometer",
    tagline: "Pore pressure & groundwater monitoring",
  },
  Inclinometer: {
    id: "inclinometer",
    label: "Inclinometer",
    href: "/products/inclinometer",
    tagline: "Lateral displacement & slope stability",
  },
  Tiltmeter: {
    id: "tiltmeter",
    label: "Tiltmeter",
    href: "/products/tiltmeter",
    tagline: "Angular rotation & structural tilt",
  },
  "Strain Gauge": {
    id: "strain-gauges",
    label: "Strain Gauges",
    href: "/products/strain-gauges",
    tagline: "Strain, stress & load monitoring",
  },
  "Data Logger": {
    id: "data-logger",
    label: "Data acquisition",
    href: "/docs",
    tagline: "Multi-channel logging & ingest",
  },
  "Wireless Node": {
    id: "wireless-node",
    label: "Connectivity",
    href: "/technology",
    tagline: "LoRaWAN / LTE / NB-IoT telemetry",
  },
};

function ProductRecommendationCard({
  recommendations,
}: {
  recommendations: SensorRecommendation[];
}) {
  const relevant = recommendations.filter((r) => r.score >= 5);
  if (relevant.length === 0) return null;

  // Deduplicate by product href
  const seen = new Set<string>();
  const products: (ProductCard & { score: number; sensor: string })[] = [];
  for (const r of [...relevant].sort((a, b) => b.score - a.score)) {
    const p = SENSOR_TO_PRODUCT[r.sensor];
    if (!p || seen.has(p.href)) continue;
    seen.add(p.href);
    products.push({ ...p, score: r.score, sensor: r.sensor });
  }
  if (products.length === 0) return null;

  return (
    <div className="mt-4 rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/12 via-accent/5 to-transparent p-5 shadow-md shadow-accent/5 animate-slideUp">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/20">
          <ShoppingCart className="h-3.5 w-3.5 text-accent" aria-hidden />
        </div>
        <p className="text-xs font-bold text-accent uppercase tracking-wider">
          Recommended Products
        </p>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {products.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="group relative flex items-start justify-between gap-3 rounded-lg border border-border/50 bg-surface/40 px-3.5 py-3 transition-all duration-200 hover:border-accent/40 hover:bg-surface/80 hover:shadow-sm hover:shadow-accent/10 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-accent/0 to-accent/0 group-hover:from-accent/5 group-hover:to-transparent transition-all duration-200" />
            <div className="min-w-0 relative z-10">
              <p className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors">{p.label}</p>
              <p className="mt-0.5 truncate text-xs text-muted group-hover:text-muted-foreground transition-colors">{p.tagline}</p>
            </div>
            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted/60 transition-all duration-200 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </Link>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/30 pt-4">
        <Link
          href="/products"
          className="flex items-center gap-1.5 text-xs font-semibold text-accent transition-all hover:gap-2 hover:text-accent-hover"
        >
          View full catalogue
          <ArrowRight className="h-3 w-3" aria-hidden />
        </Link>
        <span className="text-border/50">·</span>
        <Link
          href="/contact?topic=quote"
          className="text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          Request quote
        </Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Welcome screen
// ---------------------------------------------------------------------------

function WelcomeScreen({ onSend }: { onSend: (msg: string) => void }) {
  return (
    <div className="flex flex-col py-6">
      {/* Welcome message */}
      <div className="mb-8 flex items-start gap-3.5 animate-fadeIn">
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/40 bg-gradient-to-br from-accent/20 to-accent/10 shadow-lg shadow-accent/10">
          <BotMessageSquare className="h-5 w-5 text-accent" aria-hidden />
        </div>
        <div className="space-y-3">
          <div className="rounded-2xl rounded-tl-sm border border-accent/20 bg-gradient-to-br from-accent/8 via-transparent to-transparent px-5 py-4 shadow-sm">
            <p className="text-sm leading-relaxed text-foreground font-medium">
              👋 Hello! I&apos;m TESTOGAUGE Advisor
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              I help you plan instrumentation systems for geotechnical and structural monitoring. 
              Share your project details and I&apos;ll recommend the right sensors, estimate quantities, 
              and identify critical monitoring requirements.
            </p>
          </div>
          <p className="text-[11px] text-muted-foreground pl-1 font-medium tracking-wide">
            Select a scenario below or describe your project
          </p>
        </div>
      </div>

      {/* Scenario cards grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SCENARIOS.map(({ icon: Icon, label, desc, color, message }) => (
          <button
            key={label}
            type="button"
            onClick={() => onSend(message)}
            className="group relative flex items-start gap-3 rounded-xl border border-border/40 bg-gradient-to-br from-surface/80 to-elevated/40 p-4 text-left transition-all duration-300 hover:border-accent/40 hover:bg-gradient-to-br hover:from-surface hover:to-surface hover:shadow-md hover:shadow-accent/10 active:scale-95 overflow-hidden animate-fadeIn"
          >
            {/* Gradient overlay on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-accent/0 via-transparent to-accent/0 opacity-0 group-hover:opacity-5 transition-opacity duration-300" />

            {/* Icon */}
            <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 group-hover:scale-110 ${color}`}>
              <Icon className="h-4 w-4" aria-hidden />
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground group-hover:text-accent transition-colors duration-200">{label}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted group-hover:text-muted-foreground transition-colors duration-200">{desc}</p>
            </div>

            {/* Arrow indicator */}
            <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-lg bg-accent/0 group-hover:bg-accent/10 transition-all duration-200">
              <ArrowRight className="h-3 w-3 text-accent/0 group-hover:text-accent transition-all duration-200" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Typing dots
// ---------------------------------------------------------------------------

const DOT_DELAYS = ["delay-0", "delay-150", "delay-300"] as const;

function TypingDots() {
  return (
    <div className="flex items-center gap-2 px-2 py-1">
      {DOT_DELAYS.map((d) => (
        <span
          key={d}
          className={`h-2 w-2 rounded-full bg-accent/70 animate-bounce ${d}`}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Avatar
// ---------------------------------------------------------------------------

function AdvisorAvatar() {
  return (
    <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-gradient-to-br from-accent/20 to-accent/10 shadow-md shadow-accent/10">
      <BotMessageSquare className="h-4 w-4 text-accent" aria-hidden />
      <div className="absolute inset-0 rounded-lg animate-pulse bg-accent/20 pointer-events-none" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Public component
// ---------------------------------------------------------------------------

export function AdvisorChatPanel({
  messages,
  streamingText,
  isStreaming,
  error,
  recommendations,
  messagesEndRef,
  onSend,
  onClear,
}: {
  messages: ChatMessage[];
  streamingText: string;
  isStreaming: boolean;
  error: string | null;
  recommendations: SensorRecommendation[];
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  onSend: (content: string) => void;
  onClear: () => void;
}) {
  const [inputValue, setInputValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleSend() {
    const trimmed = inputValue.trim();
    if (!trimmed || isStreaming) return;
    onSend(trimmed);
    setInputValue("");
    setTimeout(() => textareaRef.current?.focus(), 50);
  }

  const isEmpty = messages.length === 0 && !isStreaming;
  // Show product card after last assistant message, only when not streaming and we have data
  const lastIsAssistant =
    messages.length > 0 && messages[messages.length - 1].role === "assistant";
  const showProductCard = !isStreaming && lastIsAssistant && recommendations.some((r) => r.score >= 5);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-elevated shadow-[0_4px_32px_rgba(0,0,0,0.35)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-border/40 bg-gradient-to-b from-surface to-surface/60 px-5 py-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/30 bg-gradient-to-br from-accent/20 to-accent/10 shadow-md shadow-accent/10">
            <BotMessageSquare className="h-4 w-4 text-accent" aria-hidden />
          </div>
          <div>
            <p className="text-sm font-bold leading-none text-foreground">
              TESTOGAUGE Advisor
            </p>
            <p className="mt-1 text-[9px] text-muted-foreground font-medium uppercase tracking-wider">
              {isStreaming ? "🔴 Generating response" : "✓ Ready to assist"}
            </p>
          </div>
          {isStreaming ? (
            <span className="ml-2 flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-accent">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              Live
            </span>
          ) : null}
        </div>
        {messages.length > 0 ? (
          <button
            type="button"
            aria-label="Clear conversation"
            onClick={onClear}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-all duration-200 hover:bg-red-500/10 hover:text-red-700 active:scale-95"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            Clear
          </button>
        ) : null}
      </div>

      {/* Messages */}
      <div className="min-h-[440px] max-h-[calc(100dvh-340px)] overflow-y-auto px-5 py-6 space-y-4">
        {isEmpty ? (
          <WelcomeScreen onSend={onSend} />
        ) : (
          <div className="space-y-4">
            {messages.map((m) =>
              m.role === "user" ? (
                /* User bubble */
                <div key={m.id} className="flex justify-end animate-slideInRight">
                  <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-br from-accent to-blue-600 px-5 py-3.5 text-sm leading-relaxed text-on-accent shadow-lg shadow-accent/30 font-medium">
                    {m.content}
                  </div>
                </div>
              ) : (
                /* Assistant bubble */
                <div key={m.id} className="flex items-start gap-3.5 animate-slideInLeft">
                  <AdvisorAvatar />
                  <div className="min-w-0 flex-1">
                    <div className="rounded-2xl rounded-tl-sm border border-border/50 bg-gradient-to-br from-surface to-surface/60 px-5 py-3.5 shadow-sm">
                      <MarkdownText text={m.content} />
                    </div>
                  </div>
                </div>
              ),
            )}

            {/* Streaming bubble */}
            {isStreaming && streamingText !== "" ? (
              <div className="flex items-start gap-3.5 animate-slideInLeft">
                <AdvisorAvatar />
                <div className="min-w-0 flex-1">
                  <div className="rounded-2xl rounded-tl-sm border border-border/50 bg-gradient-to-br from-surface to-surface/60 px-5 py-3.5 shadow-sm">
                    <MarkdownText text={streamingText} />
                    <span className="ml-1 inline-block h-4 w-0.5 animate-pulse rounded-full bg-accent align-middle" />
                  </div>
                </div>
              </div>
            ) : null}

            {/* Typing indicator */}
            {isStreaming && streamingText === "" ? (
              <div className="flex items-start gap-3.5 animate-slideInLeft">
                <AdvisorAvatar />
                <div className="rounded-2xl rounded-tl-sm border border-border/50 bg-gradient-to-br from-surface to-surface/60 px-5 py-2.5 shadow-sm">
                  <TypingDots />
                </div>
              </div>
            ) : null}

            {/* Product recommendation card */}
            {showProductCard ? (
              <ProductRecommendationCard recommendations={recommendations} />
            ) : null}

            {/* Error */}
            {error ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3.5 text-sm font-medium text-red-800 shadow-sm">
                ⚠️ {error}
              </div>
            ) : null}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Quick chips */}
      {!isEmpty ? (
        <div className="border-t border-border/40 bg-gradient-to-t from-surface/40 to-surface/20 px-5 py-3">
          <div className="flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action}
                type="button"
                disabled={isStreaming}
                onClick={() => onSend(action)}
                className="rounded-full border border-border/50 bg-surface/50 px-3 py-1.5 text-[10px] font-semibold text-muted-foreground transition-all duration-200 hover:border-accent/40 hover:bg-accent/8 hover:text-accent disabled:pointer-events-none disabled:opacity-30 active:scale-95"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Input */}
      <div className="border-t border-border/40 bg-gradient-to-b from-surface/60 to-elevated/40 px-5 py-4 backdrop-blur-sm">
        <div className="flex items-end gap-3">
          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              rows={2}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isStreaming}
              placeholder="Describe your project or ask a follow-up question…"
              className="w-full resize-none rounded-xl border border-border bg-elevated/60 px-4 py-3 text-sm text-foreground font-medium placeholder:text-muted-foreground/40 focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/20 disabled:opacity-50 transition-all duration-200"
            />
          </div>
          <button
            type="button"
            disabled={isStreaming || !inputValue.trim()}
            onClick={handleSend}
            aria-label="Send message"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-blue-600 shadow-lg shadow-accent/40 transition-all duration-200 hover:shadow-xl hover:shadow-accent/50 hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none"
          >
            <Send className="h-4.5 w-4.5 text-on-accent" aria-hidden />
          </button>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground/60 font-medium">⌘⏎ or click button to send</p>
      </div>
    </div>
  );
}
