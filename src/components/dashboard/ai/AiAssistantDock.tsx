"use client";

import { useAiAssistant } from "@/app/dashboard/AiAssistantContext";
import { Button } from "@/components/ui/Button";
import { MarkdownText } from "@/components/ui/MarkdownText";
import { djangoApiBase } from "@/lib/api/django";
import { postAssistantQuery } from "@/lib/api/aiMonitoring";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { MessageSquareText, RefreshCw, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Turn = {
  id: string;
  question: string;
  answer: string | null;
  citations: { label: string; href_path: string }[];
  metaLine: string | null;
  error: string | null;
};

// ---------------------------------------------------------------------------
// Example prompts
// ---------------------------------------------------------------------------

const PROMPTS = [
  "What changed in monitoring this week?",
  "Which devices need attention?",
  "Summarize open alerts and anomalies.",
  "Are any trend outlooks at risk?",
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AiAssistantDock() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const authed = status === "authenticated";
  const live = authed && !!base && !!token;

  const {
    assistantOpen,
    openAssistant,
    closeAssistant,
    assistantProjectId,
    setAssistantProjectId,
  } = useAiAssistant();

  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const run = useCallback(async () => {
    if (!live || !base || !token || !question.trim()) return;
    const q = question.trim();
    setQuestion("");
    setBusy(true);

    const pendingId = crypto.randomUUID();
    setTurns((prev) => [
      ...prev,
      { id: pendingId, question: q, answer: null, citations: [], metaLine: null, error: null },
    ]);

    // Scroll to bottom after state update
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      const res = await postAssistantQuery(base, token, {
        question: q,
        project: assistantProjectId ?? undefined,
      });

      const bits = [
        res.context_scope ? `Scope: ${res.context_scope}` : null,
        res.model ? `Model: ${res.model}` : null,
        res.note ?? null,
      ].filter(Boolean);

      setTurns((prev) =>
        prev.map((t) =>
          t.id === pendingId
            ? {
                ...t,
                answer: res.error ? null : (res.answer ?? null),
                citations: res.citations ?? [],
                metaLine: bits.length ? bits.join(" · ") : null,
                error: res.error ?? null,
              }
            : t,
        ),
      );
    } catch {
      setTurns((prev) =>
        prev.map((t) =>
          t.id === pendingId
            ? { ...t, error: "Request failed. Please try again.", answer: null }
            : t,
        ),
      );
    } finally {
      setBusy(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
    }
  }, [live, base, token, question, assistantProjectId]);

  return (
    <>
      <button
        type="button"
        onClick={openAssistant}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 tg-card px-4 py-3 text-sm font-medium text-foreground transition-[border-color,background-color,box-shadow] duration-200 hover:border-accent/35 hover:bg-surface-hover"
      >
        <MessageSquareText className="h-4 w-4 text-accent" aria-hidden />
        TESTOGAUGE assistant
      </button>

      {assistantOpen ? (
        <div
          className="fixed inset-0 z-[60] bg-background/65 backdrop-blur-sm md:bg-background/55"
          aria-hidden
          onClick={closeAssistant}
        />
      ) : null}

      <AnimatePresence>
        {assistantOpen ? (
          <motion.div
            key="assistant-panel"
            initial={{ x: 48, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 48, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed bottom-0 right-0 top-0 z-[70] flex w-full max-w-md flex-col border-l border-border/80 bg-elevated shadow-[var(--shadow-card-value)] md:top-12"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Monitoring assistant
                </p>
                <p className="text-sm font-medium text-foreground">TESTOGAUGE</p>
              </div>
              <div className="flex items-center gap-1">
                {turns.length > 0 ? (
                  <button
                    type="button"
                    className="rounded-xl p-2 text-muted-foreground transition-colors duration-200 hover:bg-surface hover:text-foreground"
                    aria-label="Clear conversation"
                    title="Clear conversation"
                    onClick={() => setTurns([])}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                ) : null}
                <button
                  type="button"
                  className="rounded-xl p-2 text-muted-foreground transition-colors duration-200 hover:bg-surface hover:text-foreground"
                  aria-label="Close assistant"
                  onClick={closeAssistant}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {!live ? (
                <div className="space-y-3 text-sm text-muted">
                  {status === "loading" ? (
                    <p>Loading session…</p>
                  ) : !authed ? (
                    <p>Sign in to ask questions about your live programs, alerts, and devices.</p>
                  ) : !base ? (
                    <p>
                      The app cannot reach the monitoring API. In production set{" "}
                      <code className="text-xs text-foreground">
                        NEXT_PUBLIC_DJANGO_API_URL
                      </code>
                      . In development, ensure the{" "}
                      <code className="text-xs text-foreground">/django-api</code> proxy can reach
                      Django.
                    </p>
                  ) : !token ? (
                    <p>
                      Your session has no API access token. Sign out and sign in again with your
                      monitoring account.
                    </p>
                  ) : null}
                </div>
              ) : (
                <>
                  <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
                    For <span className="font-medium text-foreground">instrumentation planning</span>{" "}
                    and proposal-style sensor advice, use{" "}
                    <Link
                      href="/dashboard/advisor"
                      className="text-accent hover:underline"
                      onClick={closeAssistant}
                    >
                      AI Advisor
                    </Link>{" "}
                    in the sidebar.
                  </p>
                  {/* Scope badge */}
                  {assistantProjectId != null ? (
                    <p className="mb-4 text-xs text-muted">
                      Scoped to project id {assistantProjectId}.{" "}
                      <button
                        type="button"
                        className="text-accent hover:underline"
                        onClick={() => setAssistantProjectId(null)}
                      >
                        Clear scope
                      </button>
                    </p>
                  ) : (
                    <p className="mb-4 text-xs text-muted">
                      Workspace-wide scope (all visible projects).
                    </p>
                  )}

                  {/* Conversation turns */}
                  {turns.length > 0 ? (
                    <div className="space-y-6">
                      {turns.map((turn) => (
                        <div key={turn.id} className="space-y-2">
                          {/* Question bubble */}
                          <div className="flex justify-end">
                            <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-br from-accent to-blue-600 px-4 py-2.5 text-sm font-medium leading-relaxed text-on-accent shadow-lg shadow-accent/20">
                              {turn.question}
                            </div>
                          </div>

                          {/* Answer bubble */}
                          {turn.answer !== null ? (
                            <div className="tg-card p-4">
                              {turn.metaLine ? (
                                <p className="mb-2 text-[10px] text-muted-foreground">
                                  {turn.metaLine}
                                </p>
                              ) : null}
                              <MarkdownText text={turn.answer} />
                              {turn.citations.length > 0 ? (
                                <ul className="mt-3 space-y-1 border-t border-border/40 pt-3">
                                  {turn.citations.map((c) => (
                                    <li key={c.href_path} className="text-xs">
                                      <Link
                                        href={c.href_path}
                                        className="text-accent hover:underline"
                                      >
                                        {c.label}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              ) : null}
                            </div>
                          ) : turn.error ? (
                            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-800">
                              {turn.error}
                            </p>
                          ) : (
                            /* Pending — still loading */
                            <div className="tg-card flex items-center gap-2 px-4 py-3">
                              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent/70 delay-0" />
                              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent/70 delay-150" />
                              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent/70 delay-300" />
                            </div>
                          )}
                        </div>
                      ))}
                      <div ref={bottomRef} />
                    </div>
                  ) : (
                    /* Empty state — example prompts */
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Example prompts
                      </p>
                      <ul className="mt-2 space-y-2">
                        {PROMPTS.map((p) => (
                          <li key={p}>
                            <button
                              type="button"
                              className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-left text-xs text-muted transition-[border-color,background-color] duration-200 hover:border-accent/25 hover:bg-surface-hover"
                              onClick={() => setQuestion(p)}
                            >
                              {p}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Input footer */}
            {live ? (
              <div className="border-t border-border px-4 py-3">
                <textarea
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground transition-[border-color] duration-200 focus:border-accent/40 focus:outline-none focus:ring-1 focus:ring-accent/30 disabled:opacity-50"
                  rows={2}
                  value={question}
                  disabled={busy}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                      e.preventDefault();
                      void run();
                    }
                  }}
                  placeholder="Ask about alerts, trends, or device health…"
                />
                <Button
                  type="button"
                  className="mt-2 w-full"
                  disabled={busy || !question.trim()}
                  onClick={() => void run()}
                >
                  {busy ? "Working…" : "Ask"}
                </Button>
                <p className="mt-1.5 text-center text-[10px] text-muted-foreground/60">
                  ⌘⏎ to send
                </p>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
