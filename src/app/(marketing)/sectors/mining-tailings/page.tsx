import { B2BBreadcrumb } from "@/components/b2b-marketing/B2BBreadcrumb";
import { B2BCard } from "@/components/b2b-marketing/B2BCard";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";
import { B2BCTABanner } from "@/components/b2b-marketing/B2BCTABanner";
import { B2BSection } from "@/components/b2b-marketing/B2BSection";
import { B2BSectionHeading } from "@/components/b2b-marketing/B2BSectionHeading";
import { B2BStat } from "@/components/b2b-marketing/B2BStat";
import {
  B2B_MINING_CHALLENGES,
  B2B_MINING_INSTRUMENTS,
  B2B_MINING_SERVICES,
  B2B_MINING_STATS,
  type B2BInstrumentCategory,
} from "@/lib/b2b-marketing/sector-mining";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Mining & tailings",
  description:
    "Monitoring programs for tailings storage facilities, slopes, and mine infrastructure—GISTM-aligned instrumentation and 24/7 operations.",
};

const catLabel: Record<B2BInstrumentCategory, string> = {
  sensor: "Sensor",
  connectivity: "Connectivity",
  software: "Software",
  solution: "Solution",
};

const catStyle: Record<B2BInstrumentCategory, string> = {
  sensor: "bg-[#2563eb]/12 text-[#2563eb] border-[#2563eb]/25",
  connectivity: "bg-[#0f172a]/10 text-[#0f172a] border-[#0f172a]/20",
  software: "bg-[#60a5fa]/20 text-[#0f172a] border-[#60a5fa]/40",
  solution: "bg-[#f1f5f9] text-[#0f172a] border-[#0f172a]/15",
};

function MountainHeroSvg() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.22]"
      viewBox="0 0 1200 400"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="b2bMtn1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <path d="M0 400 L0 220 L200 120 L420 200 L620 80 L900 160 L1200 100 L1200 400 Z" fill="url(#b2bMtn1)" />
      <path d="M0 400 L0 260 L280 180 L520 260 L760 140 L1200 200 L1200 400 Z" fill="#0f172a" opacity="0.55" />
    </svg>
  );
}

export default function MiningTailingsSectorPage() {
  return (
    <>
      <B2BBreadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Sectors", href: "/industries" },
          { label: "Mining & tailings" },
        ]}
      />

      <B2BSection
        variant="surface"
        pad="lg"
        contain={false}
        className="relative overflow-hidden border-b border-[#0f172a]/10"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-[#f4faf7] to-[#dbeafe]/80"
          aria-hidden
        />
        <MountainHeroSvg />
        <B2BContainer className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2563eb]">Sector</p>
          <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-b2b-display)] text-3xl font-semibold leading-tight tracking-tight text-[#0f172a] sm:text-4xl lg:text-5xl">
            Mining & tailings monitoring
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#0f172a]/75 sm:text-lg">
            Instrumentation and software for tailings storage facilities, open pits, and underground
            environments—designed for consequence-class assets and regulator-ready records.
          </p>
        </B2BContainer>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <B2BSectionHeading
              eyebrow="Challenges"
              title="Where measurements must hold up in court"
              description="Each program is engineered around failure modes, trigger levels, and the people who must act when trends move."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {B2B_MINING_CHALLENGES.map((c) => (
                <div
                  key={c.title}
                  className="b2b-card rounded-[0.625rem] border-l-[3px] border-l-[#2563eb] bg-[#f1f5f9]/50 p-5 sm:p-6"
                >
                  <h3 className="font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a]">
                    {c.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0f172a]/75">{c.body}</p>
                </div>
              ))}
            </div>

            <B2BSectionHeading
              className="mt-16"
              eyebrow="Instrumentation"
              title="Recommended instruments"
              description="Representative catalog selections—final layouts depend on site geometry, phreatic surfaces, and redundancy rules."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {B2B_MINING_INSTRUMENTS.map((i) => (
                <B2BCard key={i.name}>
                  <span
                    className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${catStyle[i.category]}`}
                  >
                    {catLabel[i.category]}
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-[#0f172a]">{i.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#0f172a]/70">{i.blurb}</p>
                </B2BCard>
              ))}
            </div>

            <B2BSectionHeading className="mt-16" eyebrow="Delivery" title="Services for this sector" />
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {B2B_MINING_SERVICES.map((s) => (
                <B2BCard key={s.title}>
                  <h3 className="font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a]">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#0f172a]/72">{s.body}</p>
                </B2BCard>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-4">
              <B2BCard className="border-[#2563eb]/20 bg-[#dbeafe]/45">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#2563eb]">At a glance</p>
                <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
                  {B2B_MINING_STATS.map((s) => (
                    <B2BStat key={s.label} value={s.value} label={s.label} className="text-left sm:text-center" />
                  ))}
                </div>
                <Link
                  href="/contact?topic=mining"
                  className="mt-6 inline-flex text-sm font-semibold text-[#2563eb] underline-offset-4 hover:underline"
                >
                  Speak with sector lead →
                </Link>
              </B2BCard>
            </div>
          </aside>
        </div>
      </B2BSection>

      <B2BCTABanner
        title="Scope a TSF or slope program with our engineers"
        subtitle="We align instrumentation density, communications, and reporting cadence to your risk register."
        primary={{ label: "Request a quote", href: "/contact?topic=quote" }}
        secondary={{ label: "Download sector brief", href: "/resources" }}
      />
    </>
  );
}
