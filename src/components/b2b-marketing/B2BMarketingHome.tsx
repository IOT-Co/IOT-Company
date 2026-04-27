import Link from "next/link";
import { B2BCTABanner } from "@/components/b2b-marketing/B2BCTABanner";
import { B2BCard } from "@/components/b2b-marketing/B2BCard";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";
import { B2BSection } from "@/components/b2b-marketing/B2BSection";
import { B2BSectionHeading } from "@/components/b2b-marketing/B2BSectionHeading";
import { B2BStat } from "@/components/b2b-marketing/B2BStat";
import { B2B_BRAND, B2B_CERTS } from "@/lib/b2b-marketing/site";
import {
  B2B_HOME_NEWS,
  B2B_HOME_PODCAST,
  B2B_HOME_PROJECTS,
  B2B_HOME_SECTORS,
  B2B_HOME_STATS,
  B2B_STACK,
} from "@/lib/b2b-marketing/home";

function HeroSensorSvg() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1200 640"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <pattern id="b2bHeroGrid" width="56" height="56" patternUnits="userSpaceOnUse">
          <path
            d="M56 0H0V56"
            fill="none"
            stroke="rgba(15,110,86,0.09)"
            strokeWidth="0.6"
          />
        </pattern>
      </defs>
      <rect width="1200" height="640" fill="url(#b2bHeroGrid)" className="b2b-hero-grid" />
      <path
        className="b2b-dash"
        d="M 170 380 C 260 320 300 260 420 220 S 620 200 720 240 S 900 300 1020 200"
        fill="none"
        stroke="#5dcaa5"
        strokeOpacity="0.35"
        strokeWidth="1.25"
      />
      <path
        className="b2b-dash"
        d="M 200 420 L 380 300 L 560 360 L 760 260 L 980 340"
        fill="none"
        stroke="#5dcaa5"
        strokeOpacity="0.28"
        strokeWidth="1.1"
      />
      <circle className="b2b-node" cx="200" cy="400" r="9" fill="#5dcaa5" />
      <circle className="b2b-node" cx="400" cy="280" r="8" fill="#5dcaa5" />
      <circle className="b2b-node" cx="580" cy="360" r="10" fill="#5dcaa5" />
      <circle className="b2b-node" cx="760" cy="250" r="8" fill="#5dcaa5" />
      <circle className="b2b-node" cx="960" cy="320" r="9" fill="#5dcaa5" />
      <circle className="b2b-node" cx="1050" cy="200" r="7" fill="#5dcaa5" />
    </svg>
  );
}

function ProjectVisual({ slug }: { slug: string }) {
  if (slug === "tailings") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full text-[#0f6e56]" aria-hidden>
        <path
          d="M0 180 Q100 120 200 140 T400 160 L400 220 L0 220Z"
          fill="currentColor"
          opacity="0.2"
        />
        <path d="M0 200 L80 150 L160 170 L260 130 L360 155 L400 145 L400 220 L0 220Z" fill="currentColor" opacity="0.35" />
        <circle cx="120" cy="155" r="4" fill="#5dcaa5" />
        <circle cx="240" cy="138" r="4" fill="#5dcaa5" />
        <circle cx="320" cy="148" r="4" fill="#5dcaa5" />
      </svg>
    );
  }
  if (slug === "metro") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full text-[#0f6e56]" aria-hidden>
        <rect x="40" y="60" width="320" height="100" rx="6" fill="currentColor" opacity="0.15" />
        <path d="M60 120h280" stroke="currentColor" strokeWidth="2" opacity="0.4" />
        <circle cx="100" cy="120" r="5" fill="#5dcaa5" />
        <circle cx="200" cy="120" r="5" fill="#5dcaa5" />
        <circle cx="300" cy="120" r="5" fill="#5dcaa5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full text-[#0f6e56]" aria-hidden>
      <path d="M200 40 L360 200 H40 Z" fill="currentColor" opacity="0.2" />
      <circle cx="200" cy="120" r="6" fill="#5dcaa5" />
    </svg>
  );
}

export function B2BMarketingHome() {
  return (
    <>
      <B2BSection
        variant="surface"
        pad="lg"
        contain={false}
        className="relative overflow-hidden border-b border-[#04342c]/10"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white via-[#f0faf6] to-[#e1f5ee]/70"
          aria-hidden
        />
        <HeroSensorSvg />
        <B2BContainer className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#0f6e56]">
            {B2B_BRAND.tagline}
          </p>
          <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-b2b-display)] text-3xl font-semibold leading-[1.12] tracking-tight text-[#04342c] sm:text-4xl lg:text-5xl">
            Monitoring instruments and software for the structures the world depends on
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#04342c]/75 sm:text-lg">
            From sensor selection to 24/7 operations, Testogauge delivers accountable monitoring programs
            for dams, tunnels, mines, energy assets, and transport corridors.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href={B2B_BRAND.ctaQuote.href}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#04342c] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0f6e56]"
            >
              Request a quote
            </Link>
            <Link
              href="/products/sensors"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#04342c]/20 bg-white/80 px-6 py-3 text-sm font-semibold text-[#04342c] transition-colors duration-200 hover:border-[#0f6e56]/40 hover:bg-white"
            >
              Browse sensors
            </Link>
          </div>
        </B2BContainer>
      </B2BSection>

      <B2BSection
        variant="white"
        pad="none"
        className="relative z-10 -mt-10 rounded-t-2xl border-x border-t border-[#04342c]/10 py-10 shadow-[0_12px_40px_rgba(4,52,44,0.07)] sm:-mt-12 sm:py-12"
      >
        <div className="grid grid-cols-2 divide-y divide-[#04342c]/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {B2B_HOME_STATS.map((s) => (
            <div key={s.label} className="flex justify-center px-3 py-8 sm:px-4 sm:py-6">
              <B2BStat value={s.value} label={s.label} />
            </div>
          ))}
        </div>
      </B2BSection>

      <B2BSection variant="warm" pad="md">
        <B2BSectionHeading
          eyebrow="Sectors"
          title="Where we deploy"
          description="Programs spanning geotechnical, structural, and environmental risk—from scoping to decommissioning evidence."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {B2B_HOME_SECTORS.map((s) => (
            <Link key={s.title} href={s.href} className="group block">
              <B2BCard className="h-full transition-colors duration-200 group-hover:bg-white">
                <h3 className="font-[family-name:var(--font-b2b-display)] text-lg font-semibold text-[#04342c]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#04342c]/70">{s.blurb}</p>
                <span className="mt-4 inline-block text-xs font-semibold uppercase tracking-wider text-[#0f6e56] transition-colors group-hover:text-[#04342c]">
                  View sector →
                </span>
              </B2BCard>
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/industries"
            className="text-sm font-semibold text-[#0f6e56] underline-offset-4 transition-colors hover:text-[#04342c] hover:underline"
          >
            View all 14 sectors
          </Link>
        </div>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <B2BSectionHeading
          eyebrow="Platform"
          title="A complete stack"
          description="Hardware, connectivity, and software engineered as one system—not a patchwork of vendors."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {B2B_STACK.map((c) => (
            <B2BCard key={c.n}>
              <p className="text-xs font-bold text-[#0f6e56]">{c.n}</p>
              <h3 className="mt-2 font-[family-name:var(--font-b2b-display)] text-lg font-semibold text-[#04342c]">
                {c.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#04342c]/72">{c.body}</p>
            </B2BCard>
          ))}
        </div>
      </B2BSection>

      <B2BSection variant="warm" pad="md">
        <B2BSectionHeading
          eyebrow="Projects"
          title="Success stories"
          description="Representative programs demonstrating how we instrument, connect, and operate at scale."
        />
        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-stretch">
          {B2B_HOME_PROJECTS.filter((p) => p.size === "large").map((p) => (
            <Link key={p.slug} href={p.href} className="group block min-h-[220px] flex-[1.4] lg:min-h-[260px]">
              <B2BCard className="flex h-full min-h-[220px] flex-col overflow-hidden p-0 transition-colors duration-200 group-hover:bg-white lg:min-h-[260px] lg:flex-row">
                <div className="h-36 shrink-0 bg-[#e1f5ee] lg:h-auto lg:w-[46%]">
                  <ProjectVisual slug={p.slug} />
                </div>
                <div className="flex flex-1 flex-col p-5 lg:py-6">
                  <h3 className="font-[family-name:var(--font-b2b-display)] text-xl font-semibold text-[#04342c]">
                    {p.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-[#04342c]/72">{p.blurb}</p>
                  <span className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#0f6e56] transition-colors group-hover:text-[#04342c]">
                    Read story →
                  </span>
                </div>
              </B2BCard>
            </Link>
          ))}
          <div className="flex flex-1 flex-col gap-4 lg:max-w-sm">
            {B2B_HOME_PROJECTS.filter((p) => p.size === "small").map((p) => (
              <Link key={p.slug} href={p.href} className="group block flex-1">
                <B2BCard className="flex h-full min-h-[140px] flex-col overflow-hidden p-0 transition-colors duration-200 group-hover:bg-white sm:flex-row lg:min-h-0">
                  <div className="h-24 w-full shrink-0 bg-[#e1f5ee] sm:h-auto sm:w-36">
                    <ProjectVisual slug={p.slug} />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#04342c]">
                      {p.title}
                    </h3>
                    <p className="mt-1 flex-1 text-xs text-[#04342c]/72">{p.blurb}</p>
                    <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[#0f6e56] transition-colors group-hover:text-[#04342c]">
                      Overview →
                    </span>
                  </div>
                </B2BCard>
              </Link>
            ))}
          </div>
        </div>
      </B2BSection>

      <B2BSection variant="white" pad="md" className="border-y border-[#04342c]/10">
        <B2BSectionHeading
          eyebrow="Partners"
          title="Owners, designers, and contractors worldwide"
          description="Representative relationships across mining, energy, transport, and public infrastructure."
          align="center"
        />
        <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="b2b-card flex aspect-[5/2] items-center justify-center rounded-lg bg-[#f1efe8]/70 text-xs font-medium text-[#04342c]/45"
            >
              Partner logo
            </div>
          ))}
        </div>
      </B2BSection>

      <B2BSection variant="warm" pad="md">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <B2BSectionHeading eyebrow="News" title="Latest updates" />
            <ul className="mt-6 space-y-3">
              {B2B_HOME_NEWS.map((n) => (
                <li key={n.title}>
                  <Link
                    href={n.href}
                    className="group block rounded-lg border border-[#04342c]/10 bg-white p-4 transition-colors duration-200 hover:border-[#0f6e56]/35"
                  >
                    <p className="text-xs font-medium uppercase tracking-wider text-[#0f6e56]">{n.date}</p>
                    <p className="mt-1 text-sm font-semibold text-[#04342c] transition-colors group-hover:text-[#0f6e56]">
                      {n.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <B2BSectionHeading eyebrow="Podcast" title={B2B_HOME_PODCAST.title} />
            <B2BCard className="mt-6">
              <p className="text-sm font-medium text-[#04342c]/80">{B2B_HOME_PODCAST.episode}</p>
              <Link
                href={B2B_HOME_PODCAST.href}
                className="mt-4 inline-flex text-sm font-semibold text-[#0f6e56] underline-offset-4 hover:underline"
              >
                Listen in resources →
              </Link>
            </B2BCard>
          </div>
        </div>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <B2BSectionHeading
          eyebrow="Certifications"
          title="Frameworks we maintain against"
          align="center"
        />
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-3 sm:gap-4">
          {B2B_CERTS.map((c) => (
            <span
              key={c}
              className="rounded-lg border border-[#04342c]/12 bg-[#f1efe8]/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-[#04342c]/85"
            >
              {c}
            </span>
          ))}
        </div>
      </B2BSection>

      <B2BCTABanner
        title="Tell us about your asset and risk drivers"
        subtitle="We respond within one business day with a clear path to instrumentation, connectivity, and operations."
        primary={{ label: "Request a quote", href: "/contact?topic=quote" }}
        secondary={{ label: "Contact sales", href: "/contact" }}
      />
    </>
  );
}
