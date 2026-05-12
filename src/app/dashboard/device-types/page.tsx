import { DynamicSensorChart } from "@/components/dashboard/DynamicSensorChart";
import { DeviceTypesFromApi } from "./DeviceTypesFromApi";
import { listDeviceTypeConfigs } from "@/lib/iot/deviceTypeConfig";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Device types",
  description: "How EnviroWatch maps each sensor family to charts, units, and alerts.",
};

export default function DeviceTypesPage() {
  const configs = listDeviceTypeConfigs();

  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Catalog
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Device types
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          How EnviroWatch maps each sensor family to charts, units, and alert
          templates. Select a device type to see its measurement profile and example output.
        </p>
      </div>

      <DeviceTypesFromApi />

      <div className="mt-10 space-y-12">
        {configs.map((c) => (
          <section
            key={c.id}
            className="tg-card p-6 lg:p-8"
          >
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <h2 className="font-display text-xl font-semibold text-foreground">
                  {c.label}
                </h2>
                <p className="mt-2 text-sm text-muted">{c.measurementSummary}</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Applications
                </p>
                <ul className="mt-2 list-inside list-disc text-sm text-muted">
                  {c.typicalApplications.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Units
                </p>
                <p className="mt-1 text-sm text-foreground">
                  {c.measurementUnits.join(", ")}
                </p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Typical alerts
                </p>
                <ul className="mt-2 space-y-1 text-sm text-muted">
                  {c.typicalAlerts.map((t) => (
                    <li key={t}>— {t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Example chart ({c.dashboardCharts[0]?.replace(/_/g, " ")})
                </p>
                <div className="mt-3 rounded-sm border border-border bg-background/50 p-2">
                  <DynamicSensorChart
                    kind={c.dashboardCharts[0] ?? "pressure"}
                    height={200}
                  />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Example metrics: {c.exampleMetrics.join(" · ")}
                </p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
