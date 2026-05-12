"use client";

import { AlertsLiveSocket } from "@/components/dashboard/AlertsLiveSocket";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Button } from "@/components/ui/Button";
import { PlatformAlertsClient } from "./PlatformAlertsClient";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import type {
  AlertSeverity,
  AlertWorkflowStatus,
  DeviceCategoryId,
  PlatformAlert,
} from "@/lib/iot/types";
import { Bell } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

type TeamMember = { id: number; email: string; first_name: string; last_name: string; role: string; };

type ApiAlert = {
  id: number;
  project: number | null;
  asset: number | null;
  device: number | null;
  severity: string;
  severity_tier?: string;
  title: string;
  message?: string;
  status: string;
  measurement_key?: string;
  created_at: string;
  smart_metadata?: {
    source_type: string;
    reasoning: string;
    dedupe_key: string;
    escalation_level: number;
  } | null;
};

type ApiProject = { id: number; name: string };

function guessCategory(key: string | undefined): DeviceCategoryId | undefined {
  if (!key) return undefined;
  const k = key.toLowerCase();
  if (k.includes("temp") || k.includes("temperature")) return "env_monitor";
  if (k.includes("humid") || k.includes("rh")) return "humidity_sensor";
  if (k.includes("pressure") || k.includes("baro")) return "pressure_sensor";
  if (k.includes("probe") || k.includes("contact")) return "temp_probe";
  if (k.includes("gateway") || k.includes("hub")) return "gateway";
  return "data_logger";
}

function mapApiAlert(a: ApiAlert): PlatformAlert {
  const sm = a.smart_metadata;
  return {
    id: String(a.id),
    severity: (a.severity as AlertSeverity) || "info",
    severityTier: a.severity_tier,
    title: a.title,
    message: a.message,
    projectId: String(a.project ?? ""),
    assetId: a.asset != null ? String(a.asset) : undefined,
    deviceId: a.device != null ? String(a.device) : undefined,
    category: guessCategory(a.measurement_key),
    createdAtLabel: new Date(a.created_at).toLocaleString(),
    workflowStatus: a.status as AlertWorkflowStatus,
    alertSource: sm?.source_type,
    smartReasoning: sm?.reasoning,
    dedupeKey: sm?.dedupe_key,
    escalationLevel: sm?.escalation_level,
  };
}

export function AlertsPageClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;
  const live =
    status === "authenticated" && !!base && !!token;

  const [alerts, setAlerts] = useState<PlatformAlert[]>([]);
  const [projectNames, setProjectNames] = useState<Record<string, string>>({});
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sourceType, setSourceType] = useState<string>("");
  const [refreshNonce, setRefreshNonce] = useState(0);

  const load = useCallback(async () => {
    if (!live || !base || !token) return;
    setLoading(true);
    try {
      const alertUrl =
        `${base}/api/alerts/` +
        (sourceType ? `?source_type=${encodeURIComponent(sourceType)}` : "");
      const [ar, pr] = await Promise.all([
        fetch(alertUrl, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
        fetch(`${base}/api/projects/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }),
      ]);
      if (!ar.ok) {
        setFailed(true);
        return;
      }
      const data = (await ar.json()) as Paginated<ApiAlert>;
      setAlerts((data.results ?? []).map(mapApiAlert));
      setFailed(false);
      if (pr.ok) {
        const pj = (await pr.json()) as Paginated<ApiProject>;
        const map: Record<string, string> = {};
        for (const p of pj.results ?? []) {
          map[String(p.id)] = p.name;
        }
        setProjectNames(map);
      }
      // Fetch team members for assign dropdown
      fetch(`${base}/api/company/users/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
        .then((r) => r.json())
        .then((d) => setTeamMembers(Array.isArray(d) ? d : []))
        .catch(() => {});
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [live, base, token, sourceType]);

  useEffect(() => {
    void load();
  }, [load, refreshNonce]);

  const canMutate = live && role !== "viewer";

  async function assignAlert(alertId: number, userId: number | null) {
    if (!base || !token) return;
    try {
      await fetch(`${base}/api/alerts/${alertId}/assign/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ user_id: userId }),
      });
      void load();
    } catch {
      // Network error — assignment not saved; list unchanged.
    }
  }

  async function patchAlert(id: string, pathSuffix: "acknowledge" | "resolve") {
    if (!base || !token) return;
    try {
      const res = await fetch(`${base}/api/alerts/${id}/${pathSuffix}/`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: "{}",
      });
      if (res.ok) await load();
    } catch {
      // Network error — action not saved; list unchanged.
    }
  }

  const refreshWs = useCallback(() => {
    void load();
  }, [load]);

  if (!live) {
    return (
      <div className="mt-8">
        <EmptyState
          icon={Bell}
          title="Sign in to view alerts"
          description="Load real threshold, health, anomaly, and predictive alerts from your Django API."
          primaryHref="/sign-in"
          primaryLabel="Sign in"
          secondaryHref="/dashboard/welcome"
          secondaryLabel="Setup guide"
        />
      </div>
    );
  }

  if (failed) {
    return (
      <>
        <AlertsLiveSocket onEvent={refreshWs} />
        <div className="mt-6 tg-card border-red-500/25 bg-red-500/[0.06] px-6 py-8 text-sm">
          <p className="font-medium text-foreground">Could not load alerts from the API.</p>
          <p className="mt-2 text-muted">
            Check that Django is running and your JWT session is valid.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              setFailed(false);
              setRefreshNonce((n) => n + 1);
            }}
          >
            Retry
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <AlertsLiveSocket onEvent={refreshWs} />
      {loading ? <p className="text-sm text-muted">Loading alerts…</p> : null}
      <PlatformAlertsClient
        alerts={alerts}
        projectNameById={projectNames}
        canMutate={canMutate}
        sourceTypeFilter={sourceType}
        onSourceTypeChange={setSourceType}
        onAcknowledge={(id) => patchAlert(id, "acknowledge")}
        onResolve={(id) => patchAlert(id, "resolve")}
        djangoBase={base}
        djangoToken={token ?? null}
        teamMembers={teamMembers}
        onAssign={assignAlert}
      />
    </>
  );
}
