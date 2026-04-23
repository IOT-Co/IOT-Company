"use client";

import { DeviceTypeBadge } from "@/components/dashboard/DeviceTypeBadge";
import { HealthBadge } from "@/components/dashboard/HealthBadge";
import type { DeviceCategoryId } from "@/lib/iot/types";
import type { IoTDevice } from "@/lib/iot/types";
import { liveProjectLabel } from "@/lib/iot/projectDisplay";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FilterBar } from "./FilterBar";

const statusOptions = [
  { id: "all", label: "All" },
  { id: "online", label: "Online" },
  { id: "offline", label: "Offline" },
  { id: "warning", label: "Warning" },
  { id: "critical", label: "Critical" },
  { id: "attention", label: "Health attention" },
  { id: "low_battery", label: "Low battery" },
  { id: "poor_signal", label: "Poor signal" },
  { id: "awaiting_data", label: "Awaiting data" },
  { id: "retired", label: "Retired" },
] as const;

type StatusFilter = (typeof statusOptions)[number]["id"];

function projectLabel(d: IoTDevice) {
  return liveProjectLabel(d.projectId, d.projectDisplayName);
}

type DeviceTableProps = {
  devices: IoTDevice[];
  /** Open anomaly count per device id string */
  anomalyOpenByDeviceId?: Record<string, number>;
  /** Latest outlook at_risk per device */
  atRiskByDeviceId?: Record<string, boolean>;
};

export function DeviceTable({
  devices,
  anomalyOpenByDeviceId,
  atRiskByDeviceId,
}: DeviceTableProps) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<DeviceCategoryId | "all">("all");
  const [projectFilter, setProjectFilter] = useState<string | "all">("all");

  const typeOptions = useMemo(() => {
    const set = new Set(devices.map((d) => d.category));
    const opts: { id: DeviceCategoryId | "all"; label: string }[] = [
      { id: "all", label: "All types" },
    ];
    set.forEach((c) =>
      opts.push({ id: c, label: c.replace(/_/g, " ") }),
    );
    return opts;
  }, [devices]);

  const projectOptions = useMemo(() => {
    const set = new Set(devices.map((d) => d.projectId));
    const opts: { id: string | "all"; label: string }[] = [
      { id: "all", label: "All projects" },
    ];
    set.forEach((id) => {
      const sample = devices.find((dev) => dev.projectId === id);
      opts.push({
        id,
        label: liveProjectLabel(id, sample?.projectDisplayName),
      });
    });
    return opts;
  }, [devices]);

  const filtered = useMemo(() => {
    return devices.filter((d) => {
      if (status === "attention") {
        const hs = d.healthState ?? (d.status === "offline" ? "offline" : "healthy");
        if (hs === "healthy") return false;
      } else if (status === "low_battery") {
        if (d.batteryPct == null || d.batteryPct > 20) return false;
      } else if (status === "poor_signal") {
        if (d.signalPct < 15) return true;
        return false;
      } else if (status === "awaiting_data") {
        const ob = d.onboardingState ?? "active";
        if (ob === "active" || ob === "retired" || ob === "offline") return false;
      } else if (status === "retired") {
        if (d.onboardingState !== "retired") return false;
      } else if (status !== "all" && d.status !== status) return false;
      if (typeFilter !== "all" && d.category !== typeFilter) return false;
      if (projectFilter !== "all" && d.projectId !== projectFilter)
        return false;
      return true;
    });
  }, [devices, status, typeFilter, projectFilter]);

  const statusColor = (s: IoTDevice["status"]) => {
    switch (s) {
      case "online":
        return "text-emerald-400/90";
      case "offline":
        return "text-muted-foreground";
      case "warning":
        return "text-amber-300/90";
      case "critical":
        return "text-red-400/90";
      default:
        return "text-foreground";
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Status
          </p>
          <FilterBar
            className="mt-2"
            options={statusOptions}
            value={status}
            onChange={setStatus}
          />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Device type
          </p>
          <FilterBar
            className="mt-2"
            options={typeOptions}
            value={typeFilter}
            onChange={setTypeFilter}
          />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Project
          </p>
          <FilterBar
            className="mt-2"
            options={projectOptions}
            value={projectFilter}
            onChange={setProjectFilter}
          />
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-sm border border-border">
        <table className="w-full min-w-[880px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted">
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Device
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Provisioning
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Type
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Serial
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Project
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Asset
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Battery
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Signal
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Status
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Health
              </th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Last seen
              </th>
              {anomalyOpenByDeviceId ? (
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Insight
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => {
              const assetLabel = d.assetLabel ?? "—";
              const deviceHref = /^\d+$/.test(d.id)
                ? `/dashboard/devices/${d.id}`
                : `/dashboard/devices?focus=${encodeURIComponent(d.id)}`;
              const retired = d.onboardingState === "retired";
              return (
                <tr
                  key={d.id}
                  className={`border-b border-border last:border-0 ${retired ? "opacity-60" : ""}`}
                >
                  <td className="px-4 py-3">
                    <Link
                      href={deviceHref}
                      className="font-medium text-foreground hover:text-accent"
                    >
                      {d.displayName}
                    </Link>
                    <p className="text-xs text-muted-foreground">{d.model}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {retired ? (
                      <span className="font-medium text-rose-400/90">Retired</span>
                    ) : d.onboardingState ? (
                      d.onboardingState.replace(/_/g, " ")
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <DeviceTypeBadge category={d.category} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {d.serial}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {projectLabel(d)}
                  </td>
                  <td className="px-4 py-3 text-muted">{assetLabel}</td>
                  <td className="px-4 py-3 text-foreground">
                    {d.batteryPct != null ? `${d.batteryPct}%` : "AC"}
                  </td>
                  <td className="px-4 py-3 text-foreground">{d.signalPct}%</td>
                  <td
                    className={`px-4 py-3 text-xs font-semibold uppercase ${statusColor(d.status)}`}
                  >
                    {d.status}
                  </td>
                  <td className="px-4 py-3">
                    <HealthBadge
                      state={
                        d.healthState ??
                        (d.status === "offline" ? "offline" : "healthy")
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {d.lastSeenLabel}
                  </td>
                  {anomalyOpenByDeviceId ? (
                    <td className="px-4 py-3 text-xs text-muted">
                      {atRiskByDeviceId?.[d.id] ? (
                        <span className="font-semibold text-amber-300/90">
                          At-risk outlook
                        </span>
                      ) : null}
                      {(anomalyOpenByDeviceId[d.id] ?? 0) > 0 ? (
                        <span className="block text-muted-foreground">
                          {anomalyOpenByDeviceId[d.id]} open anomaly
                          {(anomalyOpenByDeviceId[d.id] ?? 0) === 1 ? "" : "s"}
                        </span>
                      ) : !atRiskByDeviceId?.[d.id] ? (
                        <span className="text-muted-foreground">—</span>
                      ) : null}
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 ? (
        <p className="mt-4 text-center text-sm text-muted">
          No devices match filters.
        </p>
      ) : null}
    </div>
  );
}
