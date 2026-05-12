import { PageHeader } from "@/components/sections/PageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Platform updates and improvements to the EnviroWatch monitoring platform.",
};

const entries = [
  {
    version: "0.2.0",
    date: "March 2025",
    items: [
      "Dashboard: register projects, assets, and devices from the UI",
      "Contact form: optional webhook and Resend delivery",
      "Marketing: Privacy, Terms, Docs, case studies, careers pages",
      "API: audit log listing, company user directory, password change",
      "Threshold rules management page (dashboard)",
    ],
  },
  {
    version: "0.1.0",
    date: "Earlier",
    items: [
      "Real-time IoT data ingest and WebSocket live feed",
      "Marketing site and monitoring dashboard initial release",
      "Reports, exports, and AI monitoring assistant (beta)",
    ],
  },
] as const;

export default function ChangelogPage() {
  return (
    <>
      <PageHeader
        title="Changelog"
        description="Platform updates, new features, and improvements to the EnviroWatch monitoring system."
      />
      <div className="mx-auto max-w-2xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        {entries.map((e) => (
          <section key={e.version}>
            <div className="flex flex-wrap items-baseline gap-3">
              <h2 className="font-display text-xl font-semibold text-foreground">
                {e.version}
              </h2>
              <span className="text-sm text-muted-foreground">{e.date}</span>
            </div>
            <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-muted">
              {e.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
