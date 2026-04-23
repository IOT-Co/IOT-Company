import type { Metadata } from "next";
import { AlertsPageClient } from "./AlertsPageClient";

export const metadata: Metadata = {
  title: "Alerts",
  description: "Operational alarms across projects, assets, and device types.",
};

export default function DashboardAlertsPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Alerts
      </h1>
      <p className="mt-2 text-sm text-muted">
        With Django JWT, alerts load from <code className="text-xs">/api/alerts/</code>{" "}
        with acknowledge and resolve actions. Company alerts WebSocket keeps the list
        fresh. Without the API, demo data is shown.
      </p>
      <div className="mt-10">
        <AlertsPageClient />
      </div>
    </div>
  );
}
