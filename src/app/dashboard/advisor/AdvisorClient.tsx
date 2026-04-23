"use client";

import { useOverviewProgram } from "@/app/dashboard/OverviewProgramContext";
import type {
  AdvisorContextSource,
  AdvisorStreamEvent,
  AnalyticsResult,
  BomItem,
  ChatMessage,
  ClarificationQuestion,
  CostEstimate,
  MonitoringDecision,
  NecessityScore,
  ProjectState,
  SensorRecommendation,
} from "@/lib/advisor/types";
import { useCallback, useEffect, useRef, useState } from "react";
import { AdvisorChatPanel } from "./AdvisorChatPanel";
import { AdvisorSidePanel } from "./AdvisorSidePanel";

let msgCounter = 0;
function nextId() {
  return `msg-${++msgCounter}`;
}

export function AdvisorClient({
  onContextSources,
}: {
  onContextSources?: (sources: AdvisorContextSource[]) => void;
}) {
  const { selectedProjectId } = useOverviewProgram();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [projectState, setProjectState] = useState<Partial<ProjectState>>({});
  const [recommendations, setRecommendations] = useState<SensorRecommendation[]>([]);
  const [confidence, setConfidence] = useState<"high" | "medium" | "low" | null>(null);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsResult | null>(null);
  const [monitoringDecision, setMonitoringDecision] = useState<MonitoringDecision | null>(null);
  const [systemArchitecture, setSystemArchitecture] = useState<string | null>(null);
  const [clarificationQuestions, setClarificationQuestions] = useState<ClarificationQuestion[]>([]);
  const [necessityScore, setNecessityScore] = useState<NecessityScore | null>(null);
  const [bom, setBom] = useState<BomItem[]>([]);
  const [costEstimate, setCostEstimate] = useState<CostEstimate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll on new content
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  const sendMessage = useCallback(
    async (userContent: string) => {
      if (isStreaming || !userContent.trim()) return;

      const userMsg: ChatMessage = {
        role: "user",
        content: userContent.trim(),
        id: nextId(),
      };

      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      setStreamingText("");
      setIsStreaming(true);
      setError(null);
      // Clear stale clarification questions on each new message
      setClarificationQuestions([]);

      try {
        const res = await fetch("/api/advisor/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: nextMessages,
            projectState,
            projectId: selectedProjectId ?? undefined,
          }),
        });

        if (!res.ok || !res.body) {
          let detail = "";
          try {
            const j = (await res.clone().json()) as { error?: string };
            if (j.error) detail = ` ${j.error}`;
          } catch {
            /* ignore */
          }
          setError(
            `Request failed (HTTP ${res.status}).${detail} Check your session, API configuration, and network.`,
          );
          setIsStreaming(false);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let lineBuffer = "";
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          lineBuffer += decoder.decode(value, { stream: true });
          const lines = lineBuffer.split("\n");
          lineBuffer = lines.pop() ?? "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (!payload) continue;

            let ev: AdvisorStreamEvent;
            try {
              ev = JSON.parse(payload) as AdvisorStreamEvent;
            } catch {
              continue;
            }

            if (ev.type === "meta") {
              onContextSources?.(ev.sources);
            } else if (ev.type === "delta") {
              accumulated += ev.text;
              setStreamingText(accumulated);
            } else if (ev.type === "clarification") {
              setClarificationQuestions(ev.questions);
            } else if (ev.type === "bom") {
              setNecessityScore(ev.necessityScore);
              setBom(ev.bom);
              setCostEstimate(ev.costEstimate);
            } else if (ev.type === "analytics") {
              setAnalytics(ev.analytics);
              setMonitoringDecision(ev.monitoringDecision);
              setSystemArchitecture(ev.systemArchitecture);
            } else if (ev.type === "state") {
              setProjectState(ev.projectState);
              setRecommendations(ev.recommendations);
              setConfidence(ev.confidence);
              setMissingFields(ev.missingFields);
            } else if (ev.type === "done") {
              if (accumulated.trim()) {
                const assistantMsg: ChatMessage = {
                  role: "assistant",
                  content: accumulated,
                  id: nextId(),
                };
                setMessages((prev) => [...prev, assistantMsg]);
              }
              setStreamingText("");
              setIsStreaming(false);
            } else if (ev.type === "error") {
              setError(ev.message);
              setIsStreaming(false);
            }
          }
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? `${err.message} If the stream stopped early, try again — the advisory route may have timed out calling Django.`
            : "Network error. Please check your connection.",
        );
        setIsStreaming(false);
      }
    },
    [isStreaming, messages, projectState, selectedProjectId, onContextSources],
  );

  const onClear = useCallback(() => {
    setMessages([]);
    setStreamingText("");
    setIsStreaming(false);
    setProjectState({});
    setRecommendations([]);
    setConfidence(null);
    setMissingFields([]);
    setAnalytics(null);
    setMonitoringDecision(null);
    setSystemArchitecture(null);
    setClarificationQuestions([]);
    setNecessityScore(null);
    setBom([]);
    setCostEstimate(null);
    setError(null);
  }, []);

  return (
    <div className="mt-8 flex flex-col gap-8">
      <div className="min-w-0">
        <AdvisorChatPanel
          messages={messages}
          streamingText={streamingText}
          isStreaming={isStreaming}
          error={error}
          recommendations={recommendations}
          messagesEndRef={messagesEndRef}
          onSend={sendMessage}
          onClear={onClear}
        />
      </div>
      <div className="w-full">
        <AdvisorSidePanel
          projectState={projectState}
          recommendations={recommendations}
          confidence={confidence}
          missingFields={missingFields}
          analytics={analytics}
          monitoringDecision={monitoringDecision}
          systemArchitecture={systemArchitecture}
          clarificationQuestions={clarificationQuestions}
          necessityScore={necessityScore}
          bom={bom}
          costEstimate={costEstimate}
        />
      </div>
    </div>
  );
}
