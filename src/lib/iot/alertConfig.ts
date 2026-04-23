import type { AlertSeverity, AlertWorkflowStatus } from "./types";

export const ALERT_SEVERITY_ORDER: AlertSeverity[] = [
  "critical",
  "warning",
  "info",
];

export const WORKFLOW_STATUS_LABEL: Record<AlertWorkflowStatus, string> = {
  new: "New",
  acknowledged: "Acknowledged",
  resolved: "Resolved",
};

export function severityRank(s: AlertSeverity): number {
  return ALERT_SEVERITY_ORDER.indexOf(s);
}
