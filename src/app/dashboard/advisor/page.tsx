import type { Metadata } from "next";
import { AdvisorDashboardView } from "./AdvisorDashboardView";

export const metadata: Metadata = {
  title: "AI Advisor",
  description:
    "Instrumentation advisory for geotechnical and structural monitoring projects.",
};

export default function DashboardAdvisorPage() {
  const openAiConfigured = Boolean(process.env.OPENAI_API_KEY?.trim());

  return (
    <div className="mx-auto max-w-[1400px]">
      <AdvisorDashboardView openAiConfigured={openAiConfigured} />
    </div>
  );
}
