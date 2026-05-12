import { DashboardPageIntro } from "@/components/marketing/DashboardPageIntro";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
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
      <DashboardPageIntro
        imageSrc={IOT_IMAGES.siteEngineeringThumb}
        imageAlt="Environmental monitoring data and compliance reports"
        eyebrow="Compliance"
        title="Reports & analysis"
        description="Generate compliance reports, export telemetry data, and schedule automated deliverables — all from one hub."
      >
        <ReportsIntroClient />
      </DashboardPageIntro>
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
