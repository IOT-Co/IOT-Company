import { ReportCatalogClient } from "./ReportCatalogClient";
import { ReportsApiProvider } from "./ReportsApiContext";
import { ReportsHubClient } from "./ReportsHubClient";
import { ReportsIntroClient } from "./ReportsIntroClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reports & analysis",
  description:
    "Formal monitoring reports, exports, and AI-assisted narratives for engineering review.",
};

export default function DashboardReportsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Reports & analysis
      </h1>
      <ReportsIntroClient />
      <ReportsApiProvider>
        <ReportsHubClient />
        <h2 className="mt-16 font-display text-xl font-semibold text-foreground">
          Standard deliverables (catalog)
        </h2>
        <ReportCatalogClient />
      </ReportsApiProvider>
    </div>
  );
}
