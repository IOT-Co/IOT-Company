import { TeamClient } from "./TeamClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Team",
  description: "Users in your EnviroWatch organization.",
};

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Workspace
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Team
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          All accounts linked to your workspace. Invite team members to collaborate on monitoring
          programs and manage alert notifications together.
        </p>
      </div>
      <TeamClient />
    </div>
  );
}
