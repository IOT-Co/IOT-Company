"use client";

import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import {
  computeReportsExportGate,
  toReportsSessionStatus,
  type ReportsSessionStatus,
} from "./reports-export-gate";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ApiProject = { id: number; name: string };

export type ApiReport = {
  id: number;
  project: number;
  report_type: string;
  status: string;
  file: string | null;
  error_message: string;
  created_at: string;
};

export type ApiExportJob = {
  id: number;
  export_type: string;
  status: string;
  output_file: string | null;
  error_message: string;
  created_at: string;
};

export function mediaUrl(base: string, path: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const b = base.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${b}${p}`;
}

type ReportsApiContextValue = {
  /** NextAuth session state */
  sessionStatus: ReportsSessionStatus;
  /**
   * When authenticated but exports are disabled, explains why (missing API URL,
   * no Django JWT — e.g. Prisma-only sign-in — or viewer role).
   */
  exportBlockedReason: string | null;
  live: boolean;
  base: string | null;
  token: string | undefined;
  projects: ApiProject[];
  projectId: string;
  setProjectId: (id: string) => void;
  reports: ApiReport[];
  jobs: ApiExportJob[];
  refreshLists: () => Promise<void>;
};

const ReportsApiContext = createContext<ReportsApiContextValue | null>(null);

export function ReportsApiProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;

  const sessionStatus = toReportsSessionStatus(status);
  const { live, exportBlockedReason } = useMemo(
    () =>
      computeReportsExportGate({
        sessionStatus,
        base,
        token,
        role,
      }),
    [sessionStatus, base, token, role],
  );

  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [projectId, setProjectId] = useState("");
  const [reports, setReports] = useState<ApiReport[]>([]);
  const [jobs, setJobs] = useState<ApiExportJob[]>([]);

  const refreshLists = useCallback(async () => {
    if (!live || !base || !token) return;
    try {
      const [rr, jr, pr] = await Promise.all([
        fetch(`${base}/api/reports/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${base}/api/export-jobs/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${base}/api/projects/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
      ]);
      if (pr.ok) {
        const p = (await pr.json()) as Paginated<ApiProject>;
        const list = p.results ?? [];
        setProjects(list);
        setProjectId((prev) => {
          if (prev && list.some((x) => String(x.id) === prev)) return prev;
          return list[0] ? String(list[0].id) : "";
        });
      }
      if (rr.ok) {
        const r = (await rr.json()) as Paginated<ApiReport>;
        setReports(r.results ?? []);
      }
      if (jr.ok) {
        const j = (await jr.json()) as Paginated<ApiExportJob>;
        setJobs(j.results ?? []);
      }
    } catch {
      // Network error — leave existing state intact; user can refresh manually.
    }
  }, [live, base, token]);

  useEffect(() => {
    void refreshLists();
  }, [refreshLists]);

  const hasPendingWork = useMemo(() => {
    const jobPending = jobs.some(
      (j) => j.status === "pending" || j.status === "processing",
    );
    const reportPending = reports.some((r) => r.status === "pending");
    return jobPending || reportPending;
  }, [jobs, reports]);

  useEffect(() => {
    if (!live || !hasPendingWork) return;
    const t = window.setInterval(() => {
      void refreshLists();
    }, 5000);
    return () => clearInterval(t);
  }, [live, hasPendingWork, refreshLists]);

  const value = useMemo(
    () => ({
      sessionStatus,
      exportBlockedReason,
      live,
      base,
      token,
      projects,
      projectId,
      setProjectId,
      reports,
      jobs,
      refreshLists,
    }),
    [
      sessionStatus,
      exportBlockedReason,
      live,
      base,
      token,
      projects,
      projectId,
      reports,
      jobs,
      refreshLists,
    ],
  );

  return (
    <ReportsApiContext.Provider value={value}>
      {children}
    </ReportsApiContext.Provider>
  );
}

export function useReportsApi(): ReportsApiContextValue {
  const ctx = useContext(ReportsApiContext);
  if (!ctx) {
    throw new Error("useReportsApi must be used within ReportsApiProvider");
  }
  return ctx;
}
