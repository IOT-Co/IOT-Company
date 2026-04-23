import { PageHeader } from "@/components/sections/PageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How TESTOGAUGE describes handling of information for this marketing site and demo dashboard.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        title="Privacy"
        description="Summary privacy statement for the public website and client dashboard demo. Replace with counsel-reviewed policy before production."
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-6 text-sm leading-relaxed text-muted sm:text-base">
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              What this site collects
            </h2>
            <p className="mt-3">
              Contact form submissions include the fields you provide (name,
              email, message, and optional project context). Authentication for
              the dashboard uses cookies and tokens as implemented by your
              deployment (e.g. NextAuth session cookies, Django JWT when
              configured).
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              How we use it
            </h2>
            <p className="mt-3">
              Information is used to respond to inquiries and to operate the
              monitoring demo. Production deployments should document lawful
              bases, retention, subprocessors, and regional rights (GDPR, CCPA,
              etc.) as applicable.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Third parties
            </h2>
            <p className="mt-3">
              If you configure outbound delivery (e.g. webhook, transactional
              email), data is transmitted to those providers under their terms.
              Telemetry and device data in the demo are processed by your own
              backend infrastructure.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Contact
            </h2>
            <p className="mt-3">
              Questions about this policy can be directed through the{" "}
              <a href="/contact" className="text-accent hover:text-foreground">
                contact page
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
