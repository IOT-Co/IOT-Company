import { ActivityAuditClient } from "./ActivityAuditClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Activity",
  description: "Audit log of actions for your organization.",
};

export default function ActivityPage() {
  return (
    <div className="mx-auto max-w-[1100px]">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Audit
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Activity
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          A full audit trail of configuration changes, user actions, and system events across
          your organization — useful for compliance and incident reviews.
        </p>
      </div>
      <ActivityAuditClient />
    </div>
  );
}
