"use client";

import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "tg-overview-project-id";

export type OverviewProgramRow = {
  id: number;
  name: string;
  location: string;
};

type ApiProject = {
  id: number;
  name: string;
  location?: string;
};

type OverviewProgramContextValue = {
  projects: OverviewProgramRow[];
  selectedProjectId: number | null;
  setSelectedProjectId: (id: number | null) => void;
  ready: boolean;
  live: boolean;
};

const OverviewProgramContext =
  createContext<OverviewProgramContextValue | null>(null);

export function OverviewProgramProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live =
    status === "authenticated" && !!base && !!token;

  const [projects, setProjects] = useState<OverviewProgramRow[]>([]);
  const [selectedProjectId, setSelectedState] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!live || !base || !token) {
      setProjects([]);
      setSelectedState(null);
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);
    (async () => {
      const res = await fetch(`${base}/api/projects/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (cancelled) return;
      if (!res.ok) {
        setProjects([]);
        setSelectedState(null);
        setReady(true);
        return;
      }
      const data = (await res.json()) as Paginated<ApiProject>;
      const list = (data.results ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        location: p.location?.trim() || "—",
      }));
      setProjects(list);

      let nextId: number | null = null;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = Number.parseInt(raw, 10);
          if (list.some((p) => p.id === parsed)) nextId = parsed;
        }
      } catch {
        /* ignore */
      }
      if (nextId == null && list.length) nextId = list[0].id;
      setSelectedState(nextId);
      setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [live, base, token]);

  const setSelectedProjectId = useCallback((id: number | null) => {
    setSelectedState(id);
    try {
      if (id != null) window.localStorage.setItem(STORAGE_KEY, String(id));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(
    () => ({
      projects,
      selectedProjectId,
      setSelectedProjectId,
      ready,
      live,
    }),
    [projects, selectedProjectId, setSelectedProjectId, ready, live],
  );

  return (
    <OverviewProgramContext.Provider value={value}>
      {children}
    </OverviewProgramContext.Provider>
  );
}

export function useOverviewProgram(): OverviewProgramContextValue {
  const ctx = useContext(OverviewProgramContext);
  if (!ctx) {
    throw new Error(
      "useOverviewProgram must be used within OverviewProgramProvider",
    );
  }
  return ctx;
}
