import { PageHeader } from "@/components/sections/PageHeader";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "Terms of use for the EnviroWatch marketing site and dashboard demo environment.",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader
        title="Terms of use"
        description="Standard sections for a SaaS-style monitoring product. Have qualified counsel review before production use."
      />
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-8 text-sm leading-relaxed text-muted sm:text-base">
          <p className="rounded-sm border border-border bg-surface-muted/60 px-4 py-3 text-xs text-muted-foreground">
            This text is a starting template, not legal advice. Replace entity
            names, governing law, data-processing clauses, and SLAs to match your
            contracts and jurisdiction.
          </p>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Agreement
            </h2>
            <p className="mt-3">
              By accessing the website or dashboard you agree to these terms.
              If you use EnviroWatch under an order form, enterprise agreement,
              or other written contract, that document controls where it
              conflicts with this page.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Service and evaluation
            </h2>
            <p className="mt-3">
              The platform may include sample programs, synthetic telemetry, or
              non-production integrations. Features and availability can change.
              Monitoring and alerting outputs support operational awareness but
              do not replace certified instrumentation, design validation, or
              regulatory sign-off.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Accounts and security
            </h2>
            <p className="mt-3">
              You are responsible for safeguarding credentials, API keys, and
              device tokens. Notify us promptly of suspected unauthorized use.
              We may suspend access that poses risk to the service or other
              customers.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Data and privacy
            </h2>
            <p className="mt-3">
              Telemetry and account data are processed to provide the service.
              See the{" "}
              <a className="text-accent hover:underline" href="/privacy">
                privacy policy
              </a>{" "}
              for categories of data and retention expectations. Do not submit
              personal data beyond what is necessary unless appropriate
              agreements and safeguards are in place.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Intellectual property
            </h2>
            <p className="mt-3">
              EnviroWatch branding, software, and documentation remain our
              property or that of our licensors. You receive a limited,
              non-exclusive right to use the service during your subscription or
              trial.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Disclaimer of warranties
            </h2>
            <p className="mt-3">
              The service is provided “as is” and “as available” to the maximum
              extent permitted by law. We disclaim implied warranties of
              merchantability, fitness for a particular purpose, and
              non-infringement except where such disclaimers are prohibited.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Limitation of liability
            </h2>
            <p className="mt-3">
              To the extent permitted by law, neither party is liable for
              indirect, incidental, special, consequential, or punitive damages,
              or for loss of profits, data, or goodwill, arising from use of the
              service. Aggregate liability for direct damages may be capped as
              set forth in your subscription agreement, or otherwise at fees paid
              in the twelve months preceding the claim.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Acceptable use
            </h2>
            <p className="mt-3">
              You may not probe, disrupt, or overload the service; scrape except
              via documented APIs; or use the product for unlawful, harmful, or
              deceptive activities. Ingest and automation must respect rate limits
              and credential scope.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Governing law
            </h2>
            <p className="mt-3">
              Specify the jurisdiction and venue that applies to your entity
              (for example, courts in your state or country). Until you replace
              this paragraph, disputes are intended to be resolved in good faith
              negotiation before formal proceedings.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground">
              Changes
            </h2>
            <p className="mt-3">
              We may update these terms to reflect product, legal, or security
              requirements. Material changes will be communicated where
              required. Continued use after the effective date constitutes
              acceptance where allowed by law.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
