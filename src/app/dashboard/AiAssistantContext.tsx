"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type AiAssistantContextValue = {
  assistantProjectId: number | null;
  setAssistantProjectId: (id: number | null) => void;
  openAssistant: () => void;
  closeAssistant: () => void;
  assistantOpen: boolean;
};

const AiAssistantContext = createContext<AiAssistantContextValue | null>(null);

export function AiAssistantProvider({ children }: { children: ReactNode }) {
  const [assistantProjectId, setAssistantProjectId] = useState<number | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const openAssistant = useCallback(() => setAssistantOpen(true), []);
  const closeAssistant = useCallback(() => setAssistantOpen(false), []);

  const value = useMemo(
    () => ({
      assistantProjectId,
      setAssistantProjectId,
      openAssistant,
      closeAssistant,
      assistantOpen,
    }),
    [assistantProjectId, openAssistant, closeAssistant, assistantOpen],
  );

  return (
    <AiAssistantContext.Provider value={value}>{children}</AiAssistantContext.Provider>
  );
}

export function useAiAssistant() {
  const ctx = useContext(AiAssistantContext);
  if (!ctx) {
    throw new Error("useAiAssistant must be used within AiAssistantProvider");
  }
  return ctx;
}
