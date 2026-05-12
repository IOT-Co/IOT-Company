import { B2BBreadcrumb } from "@/components/b2b-marketing/B2BBreadcrumb";
import { B2BCard } from "@/components/b2b-marketing/B2BCard";
import { B2BCTABanner } from "@/components/b2b-marketing/B2BCTABanner";
import { B2BSection } from "@/components/b2b-marketing/B2BSection";
import { B2BSectionHeading } from "@/components/b2b-marketing/B2BSectionHeading";
import { B2B_SERVICE_LIFECYCLE, B2B_SERVICE_LINES } from "@/lib/b2b-marketing/services-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Nine accountable service lines—from monitoring operations to calibration, inspection, NDT, and industrial automation.",
};

export default function ServicesPage() {
  return (
    <>
      <B2BBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Services" }]} />

      <B2BSection variant="surface" pad="lg" className="relative overflow-hidden border-b border-[#0f172a]/10">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #ffffff 0%, transparent 55%), radial-gradient(circle at 72% 18%, rgba(96,165,250,0.2) 0, transparent 46%)",
          }}
        />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2563eb]">Services</p>
          <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-b2b-display)] text-3xl font-semibold leading-tight tracking-tight text-[#0f172a] sm:text-4xl lg:text-5xl">
            Nine service lines, one accountable team
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#0f172a]/75 sm:text-lg">
            Instrumentation, connectivity, software, field services, and compliance disciplines
            orchestrated under a single program manager—so accountability does not fragment at handoffs.
          </p>
        </div>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {B2B_SERVICE_LINES.map((s) => (
            <B2BCard key={s.n}>
              <p className="text-xs font-bold text-[#2563eb]">{s.n}</p>
              <h2 className="mt-2 font-[family-name:var(--font-b2b-display)] text-lg font-semibold text-[#0f172a]">
                {s.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#0f172a]/75">{s.body}</p>
            </B2BCard>
          ))}
        </div>
      </B2BSection>

      <B2BSection variant="warm" pad="md">
        <B2BSectionHeading
          eyebrow="Lifecycle"
          title="Discovery through maintain"
          description="A single thread from first site visit to obsolescence planning—no silent gaps between contractors."
        />
        <ol className="mt-10 grid gap-4 md:grid-cols-5">
          {B2B_SERVICE_LIFECYCLE.map((step, i) => (
            <li key={step.n}>
              <B2BCard className="relative h-full pt-2">
                <span className="absolute right-4 top-4 font-[family-name:var(--font-b2b-display)] text-3xl font-bold text-[#0f172a]/10">
                  {step.n}
                </span>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2563eb]">Step {i + 1}</p>
                <h3 className="mt-2 font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a]">
                  {step.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#0f172a]/72">{step.body}</p>
              </B2BCard>
            </li>
          ))}
        </ol>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14 lg:items-start">
          <B2BSectionHeading
            eyebrow="Advisory"
            title="Management consulting for monitoring governance"
            description="We help owners align accountability, data quality, and regulator expectations before capital hits the field."
          />
          <B2BCard className="border-[#2563eb]/25 bg-[#dbeafe]/40 lg:mt-2">
            <p className="text-sm italic leading-relaxed text-[#0f172a]/85">
              &ldquo;The EnviroWatch team configured alerts for all our locations in an afternoon. We went from zero visibility to full coverage with automated daily reports our compliance officer actually reads.&rdquo;
            </p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
              Operations Manager, multi-location grocery chain
            </p>
          </B2BCard>
        </div>
      </B2BSection>

      <B2BCTABanner
        title="Book a discovery workshop with our leads"
        subtitle="We will pressure-test scope, interfaces, and escalation paths before you commit to procurement."
        primary={{ label: "Schedule discovery", href: "/contact?topic=discovery" }}
        secondary={{ label: "Download service matrix", href: "/resources" }}
      />
    </>
  );
}
