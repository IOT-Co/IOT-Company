import { CsvAnalysisClient } from "./CsvAnalysisClient";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "CSV Analysis" };

export default function CsvAnalysisPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Analysis
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          CSV Analysis
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Upload a telemetry CSV exported from any data logger or monitoring device. The AI
          analyst will validate, parse, and return structured monitoring insights.
        </p>
      </div>
      <CsvAnalysisClient />
    </div>
  );
}
