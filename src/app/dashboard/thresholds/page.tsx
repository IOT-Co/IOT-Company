import { ThresholdsClient } from "./ThresholdsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thresholds",
  description: "Alert threshold rules for telemetry measurements.",
};

export default function ThresholdsPage() {
  return (
    <div className="mx-auto max-w-[1100px]">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Configuration
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Threshold rules
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Define safe temperature and humidity ranges for each location and device type. Rules
          trigger alerts automatically when readings breach your defined limits.
        </p>
      </div>
      <ThresholdsClient />
    </div>
  );
}
