import { TeamClient } from "./TeamClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Team",
  description: "Users in your TESTOGAUGE organization.",
};

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Team
      </h1>
      <p className="mt-2 text-sm text-muted">
        Directory of accounts linked to your company. Owners and admins should
        coordinate seat changes with billing.
      </p>
      <TeamClient />
    </div>
  );
}
