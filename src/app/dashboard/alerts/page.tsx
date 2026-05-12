import type { Metadata } from "next";
import { AlertsPageClient } from "./AlertsPageClient";

export const metadata: Metadata = {
  title: "Alerts",
  description: "Monitor and manage environmental alerts across all your locations and devices.",
};

export default function DashboardAlertsPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
            Monitoring
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Alerts
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Temperature, humidity, and threshold breaches across all your locations — acknowledge
            or resolve alerts to keep your compliance log clean.
          </p>
        </div>
      </div>
      <div className="mt-8">
        <AlertsPageClient />
      </div>
    </div>
  );
}
