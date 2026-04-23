import { ActivityAuditClient } from "./ActivityAuditClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Activity",
  description: "Audit log of actions for your organization.",
};

export default function ActivityPage() {
  return (
    <div className="mx-auto max-w-[1100px]">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Activity
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Company-scoped audit entries from the API. Populate{" "}
        <code className="text-xs">AuditLog</code> from your workflows for a full
        operational trail.
      </p>
      <ActivityAuditClient />
    </div>
  );
}
