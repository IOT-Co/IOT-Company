import { projectsHubIntro } from "@/lib/dashboard-program-copy";
import { ProjectsListClient } from "./ProjectsListClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description: "Monitoring programs and instrumented sites.",
};

export default function DashboardProjectsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Projects
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">{projectsHubIntro}</p>

      <ProjectsListClient />
    </div>
  );
}
