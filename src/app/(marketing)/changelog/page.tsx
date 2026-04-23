import { PageHeader } from "@/components/sections/PageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Recent updates to the TESTOGAUGE web client and API surface.",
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
      "Django REST API with JWT, IoT ingest, WebSockets",
      "Next.js marketing site and dashboard with live/mode fallbacks",
      "Reports, exports, AI monitoring hooks (demo)",
    ],
  },
] as const;

export default function ChangelogPage() {
  return (
    <>
      <PageHeader
        title="Changelog"
        description="High-level release notes for the reference implementation. Pin versions in your own deployment documentation."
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
