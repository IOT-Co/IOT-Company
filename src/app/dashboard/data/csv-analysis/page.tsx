import { CsvAnalysisClient } from "./CsvAnalysisClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "CSV Analysis" };

export default function CsvAnalysisPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        CSV Analysis
      </h1>
      <p className="mt-2 text-sm text-muted">
        Upload a telemetry CSV exported from any data logger or monitoring device. The AI
        analyst will validate, parse, and return structured monitoring insights.
      </p>
      <CsvAnalysisClient />
    </div>
  );
}
