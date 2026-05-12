import { projectsHubIntro } from "@/lib/dashboard-program-copy";
import { ProjectsListClient } from "./ProjectsListClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Locations",
  description: "Monitoring programs and instrumented sites.",
};

export default function DashboardProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Network
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Locations
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{projectsHubIntro}</p>
      </div>
      <ProjectsListClient />
    </div>
  );
}
