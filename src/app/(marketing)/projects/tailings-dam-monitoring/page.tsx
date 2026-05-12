import { B2BBreadcrumb } from "@/components/b2b-marketing/B2BBreadcrumb";
import { B2BCard } from "@/components/b2b-marketing/B2BCard";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";
import { B2BCTABanner } from "@/components/b2b-marketing/B2BCTABanner";
import { B2BSection } from "@/components/b2b-marketing/B2BSection";
import { B2BSectionHeading } from "@/components/b2b-marketing/B2BSectionHeading";
import { B2BStat } from "@/components/b2b-marketing/B2BStat";
import {
  B2B_TAILINGS_FACTS,
  B2B_TAILINGS_RELATED,
  B2B_TAILINGS_RESULTS,
  B2B_TAILINGS_SENSORS,
  B2B_TAILINGS_SERVICES,
  B2B_TAILINGS_TAGS,
} from "@/lib/b2b-marketing/project-tailings";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Tailings dam monitoring",
  description:
    "Case study: high-consequence TSF with distributed piezometers, inclinometers, GNSS, and tilt—99.6% uptime and regulator-ready records.",
};

function DamHeroSvg() {
  return (
    <svg
      className="absolute inset-0 h-full w-full text-[#2563eb]"
      viewBox="0 0 1200 320"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      <defs>
        <pattern id="damGrid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="1200" height="320" fill="url(#damGrid)" />
      <path
        d="M80 260 Q400 80 700 140 T1120 200 L1120 320 L80 320Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeOpacity="0.35"
      />
      <circle cx="320" cy="200" r="5" fill="currentColor" />
      <circle cx="520" cy="160" r="5" fill="currentColor" />
      <circle cx="720" cy="175" r="5" fill="currentColor" />
      <path
        d="M320 200 L520 160 L720 175"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="4 6"
      />
    </svg>
  );
}

export default function TailingsDamCaseStudyPage() {
  return (
    <>
      <B2BBreadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Projects", href: "/projects" },
          { label: "Tailings dam monitoring" },
        ]}
      />

      <B2BSection variant="white" pad="md" className="border-b border-[#0f172a]/10">
        <div className="flex flex-wrap gap-2">
          {B2B_TAILINGS_TAGS.map((t) => (
            <span
              key={t.label}
              className="rounded-full border border-[#0f172a]/12 bg-[#f1f5f9]/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#0f172a]/80"
            >
              {t.label}
            </span>
          ))}
        </div>
        <h1 className="mt-6 max-w-4xl font-[family-name:var(--font-b2b-display)] text-3xl font-semibold leading-tight tracking-tight text-[#0f172a] sm:text-4xl lg:text-5xl">
          Tailings dam integrity program with distributed pore pressure and displacement
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#0f172a]/75 sm:text-lg">
          A multi-year deployment combining vibrating wire piezometers, inclinometer strings, GNSS, and tilt
          on a very high consequence facility—operated under strict QA and dual-path communications.
        </p>
      </B2BSection>

      <B2BSection
        variant="surface"
        pad="none"
        contain={false}
        className="relative overflow-hidden border-y border-[#0f172a]/10"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-[#eff6ff] to-[#dbeafe]/90"
          aria-hidden
        />
        <DamHeroSvg />
        <B2BContainer className="relative z-10 py-12 text-center text-sm font-medium text-[#0f172a]/68 sm:py-16">
          Program visualization — dam profile with sensor markers and mesh uplinks (schematic).
        </B2BContainer>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <article className="lg:col-span-8">
            <B2BSectionHeading eyebrow="Challenge" title="Unify evidence under one accountable spine" />
            <p className="mt-4 text-sm leading-relaxed text-[#0f172a]/80 sm:text-base">
              The owner required continuous confirmation of phreatic response and internal deformation during staged
              raises, with evidence suitable for independent review. Legacy systems could not unify QA, alarming,
              and audit trails across contractors.
            </p>
            <B2BSectionHeading className="mt-12" eyebrow="Approach" title="Redundancy, edge resilience, peer-reviewed thresholds" />
            <p className="mt-4 text-sm leading-relaxed text-[#0f172a]/80 sm:text-base">
              EnviroWatch engineered channel redundancy, store-and-forward at the edge, and peer-reviewed thresholds
              tied to the dam safety management plan. Field crews worked to a single commissioning checklist with
              sign-off gates at each crest raise.
            </p>
            <B2BSectionHeading className="mt-12" eyebrow="Outcome" title="Faster answers when regulators ask why" />
            <p className="mt-4 text-sm leading-relaxed text-[#0f172a]/80 sm:text-base">
              Regulators received consistent exports with traceable edits. Operations cut duplicate reporting and
              shortened escalation cycles during storm loading events.
            </p>
            <h3 className="mt-12 font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a]">
              Sensor counts (installed)
            </h3>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {B2B_TAILINGS_SENSORS.map((s) => (
                <li
                  key={s}
                  className="rounded-lg border border-[#0f172a]/10 bg-[#f1f5f9]/55 px-3 py-2.5 text-sm font-medium text-[#0f172a]"
                >
                  {s}
                </li>
              ))}
            </ul>
          </article>
          <aside className="space-y-4 lg:col-span-4">
            <B2BCard>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#2563eb]">Project facts</h3>
              <dl className="mt-4 space-y-3 text-sm">
                {B2B_TAILINGS_FACTS.map((f) => (
                  <div key={f.label} className="flex justify-between gap-4 border-b border-[#0f172a]/10 pb-2 last:border-0 last:pb-0">
                    <dt className="text-[#0f172a]/60">{f.label}</dt>
                    <dd className="text-right font-medium text-[#0f172a]">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </B2BCard>
            <B2BCard>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[#2563eb]">Services provided</h3>
              <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-[#0f172a]/80">
                {B2B_TAILINGS_SERVICES.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </B2BCard>
          </aside>
        </div>
      </B2BSection>

      <B2BSection variant="warm" pad="md">
        <B2BSectionHeading
          eyebrow="Impact"
          title="Results by the numbers"
          align="center"
        />
        <div className="mx-auto mt-10 grid max-w-4xl grid-cols-2 gap-8 md:grid-cols-4 md:gap-6">
          {B2B_TAILINGS_RESULTS.map((r) => (
            <B2BStat key={r.label} value={r.value} label={r.label} />
          ))}
        </div>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <B2BCard className="mx-auto max-w-3xl border-[#2563eb]/25 bg-[#dbeafe]/35">
          <p className="text-center text-base italic leading-relaxed text-[#0f172a]/90">
            “We finally had one data spine the dam safety panel could trust. When the regulator asked for provenance,
            we answered in minutes—not weeks.”
          </p>
          <p className="mt-4 text-center text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
            Chief Dam Safety Engineer (anonymous)
          </p>
        </B2BCard>
      </B2BSection>

      <B2BSection variant="warm" pad="md" className="border-t border-[#0f172a]/10">
        <B2BSectionHeading eyebrow="Related" title="Comparable programs" />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {B2B_TAILINGS_RELATED.map((r) => (
            <Link key={r.title} href={r.href} className="group block">
              <B2BCard className="h-full transition-colors duration-200 group-hover:bg-white">
                <h3 className="font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a]">
                  {r.title}
                </h3>
                <p className="mt-2 text-sm text-[#0f172a]/72">{r.blurb}</p>
              </B2BCard>
            </Link>
          ))}
        </div>
      </B2BSection>

      <B2BCTABanner
        title="Start a comparable program on your TSF"
        primary={{ label: "Request a quote", href: "/contact?topic=quote" }}
        secondary={{ label: "Talk to sector lead", href: "/contact?topic=mining" }}
      />
    </>
  );
}
