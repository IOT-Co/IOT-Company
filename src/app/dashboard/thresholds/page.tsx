import { ThresholdsClient } from "./ThresholdsClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Thresholds",
  description: "Alert threshold rules for telemetry measurements.",
};

export default function ThresholdsPage() {
  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Threshold rules
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Rules evaluate after ingest and may create alerts. Scoped rules target
        a project, device, asset, or device type when set via the API.
      </p>
      <ThresholdsClient />
    </div>
  );
}
