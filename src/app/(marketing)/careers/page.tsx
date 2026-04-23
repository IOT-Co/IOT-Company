import { PageHeader } from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/Button";
import { SITE } from "@/lib/constants";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers",
  description: "Build monitoring software and field partnerships at TESTOGAUGE.",
};

const careersAtsUrl = process.env.NEXT_PUBLIC_CAREERS_ATS_URL?.trim();

export default function CareersPage() {
  return (
    <>
      <PageHeader
        title="Careers"
        description="We hire engineers who respect measurement integrity—from firmware and data pipelines to customer-facing instrumentation programs."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
        <section className="tg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-foreground">
            Open roles (demo)
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {careersAtsUrl
              ? "Open roles are listed on our applicant system. You can still email us for general inquiries."
              : "This marketing site does not embed a live ATS by default. For hiring inquiries, email us with your background and the discipline you want to work in (field applications, platform, or reliability). To link an external ATS, set NEXT_PUBLIC_CAREERS_ATS_URL."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {careersAtsUrl ? (
              <Button href={careersAtsUrl} variant="primary">
                View openings
              </Button>
            ) : null}
            <Button
              href={`mailto:${SITE.email}?subject=Careers%20inquiry`}
              variant={careersAtsUrl ? "outline" : "primary"}
            >
              Email careers
            </Button>
          </div>
        </section>
        <section className="rounded-sm border border-border bg-surface-muted p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-foreground">
            What we value
          </h2>
          <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-muted">
            <li>Defensible data and honest uncertainty communication</li>
            <li>Field empathy—installers and analysts in the same conversation</li>
            <li>Long-horizon thinking for infrastructure owners</li>
          </ul>
        </section>
      </div>
    </>
  );
}
