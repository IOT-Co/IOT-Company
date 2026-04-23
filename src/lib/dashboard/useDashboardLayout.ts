"use client";

import { djangoApiBase } from "@/lib/api/django";
import {
  DEFAULT_DASHBOARD_LAYOUT,
  fetchMeDashboardLayout,
  normalizeDashboardLayout,
  patchMeDashboardLayout,
  readLocalDashboardLayout,
  type DashboardLayout,
  writeLocalDashboardLayout,
} from "@/lib/dashboard/layoutStorage";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

export function useDashboardLayout() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const canSync =
    status === "authenticated" && !!base && !!token;

  const [layout, setLayoutState] = useState<DashboardLayout>(() =>
    normalizeDashboardLayout(null),
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (canSync && base && token) {
        const fromApi = await fetchMeDashboardLayout(base, token);
        if (cancelled) return;
        const next = fromApi ?? readLocalDashboardLayout();
        setLayoutState(next);
        writeLocalDashboardLayout(next);
      } else {
        if (cancelled) return;
        setLayoutState(readLocalDashboardLayout());
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [canSync, base, token]);

  const setLayout = useCallback((next: DashboardLayout) => {
    const normalized = normalizeDashboardLayout(next);
    setLayoutState(normalized);
    writeLocalDashboardLayout(normalized);
  }, []);

  const resetLayout = useCallback(() => {
    const next = {
      ...DEFAULT_DASHBOARD_LAYOUT,
      order: [...DEFAULT_DASHBOARD_LAYOUT.order],
      hidden: [...DEFAULT_DASHBOARD_LAYOUT.hidden],
    };
    setLayout(next);
  }, [setLayout]);

  const persistLayout = useCallback(
    async (next: DashboardLayout) => {
      const normalized = normalizeDashboardLayout(next);
      setLayoutState(normalized);
      writeLocalDashboardLayout(normalized);
      if (canSync && base && token) {
        const saved = await patchMeDashboardLayout(base, token, normalized);
        if (saved) {
          setLayoutState(saved);
          writeLocalDashboardLayout(saved);
          return true;
        }
        return false;
      }
      return true;
    },
    [canSync, base, token],
  );

  return {
    layout,
    ready,
    canSync,
    setLayout,
    resetLayout,
    persistLayout,
  };
}
