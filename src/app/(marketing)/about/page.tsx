import { AboutTeam } from "@/components/sections/AboutTeam";
import { PageHeader } from "@/components/sections/PageHeader";
import {
  ABOUT_PULL_QUOTE,
  ABOUT_SECTIONS,
  ABOUT_VALUES,
} from "@/lib/constants";
import { FadeInView } from "@/components/ui/Motion";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story behind EnviroWatch — commercial environmental monitoring, smart alerting, and monitoring partnerships for businesses that protect inventory, compliance, and uptime.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="We built the monitoring system we wished existed"
        description="EnviroWatch is the story of engineers and business operators who wanted environmental monitoring to be as reliable as the businesses it protects — from the first sensor installed to the compliance report generated a year later."
      />
      <div className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35]"
          aria-hidden
        >
          <div className="absolute left-1/2 top-[8%] h-[min(70vw,520px)] w-[min(70vw,520px)] -translate-x-1/2 rounded-full bg-accent/15 blur-[100px]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(37,99,235,0.08),transparent)]" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <FadeInView>
            <p className="mx-auto max-w-2xl text-center text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              Our story
            </p>
            <p className="mx-auto mt-4 max-w-3xl text-center font-display text-2xl font-semibold leading-snug tracking-tight text-foreground sm:text-3xl">
              Instrumentation is only the opening chapter. The plot is whether
              the data survives the project — and the people who depend on it.
            </p>
          </FadeInView>

          <div className="mx-auto mt-14 max-w-3xl">
            <FadeInView delay={0.06}>
              <div className="rounded-2xl border border-border-strong/80 bg-gradient-to-br from-surface via-surface to-elevated p-8 shadow-[var(--shadow-card-value)] sm:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Prologue
                </p>
                <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
                  Before there was a platform, there were restaurant owners
                  finding spoiled inventory on Monday morning, pharmacies
                  failing compliance audits for incomplete temperature logs, and
                  the quiet worry that a fridge failure overnight would go
                  unnoticed until too late. EnviroWatch exists in that space —
                  where operational judgment meets a monitoring stream that
                  stays on when everything else goes wrong.
                </p>
              </div>
            </FadeInView>
          </div>

          <div className="mx-auto mt-20 max-w-3xl">
            <div className="flex flex-col gap-16 lg:gap-24">
              {ABOUT_SECTIONS.map((section, i) => (
                <FadeInView key={section.title} delay={i * 0.04}>
                  <section className="relative border-l-2 border-accent/25 pl-8 sm:pl-10">
                    <span
                      className="absolute -left-[5px] top-2 block h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_12px_rgba(37,99,235,0.45)]"
                      aria-hidden
                    />
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                      {section.eyebrow}
                    </p>
                    <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                      {section.title}
                    </h2>
                    <div className="mt-6 space-y-4 text-base leading-relaxed text-muted sm:text-lg">
                      {section.paragraphs.map((p, pi) => (
                        <p key={`${section.title}-${pi}`}>{p}</p>
                      ))}
                    </div>
                  </section>
                </FadeInView>
              ))}
            </div>
          </div>

          <FadeInView delay={0.08}>
            <figure className="mx-auto mt-20 max-w-3xl border-y border-border py-12 text-center">
              <blockquote className="font-display text-xl font-medium leading-snug tracking-tight text-foreground sm:text-2xl">
                “{ABOUT_PULL_QUOTE.text}”
              </blockquote>
              <figcaption className="mt-6 text-sm text-muted-foreground">
                {ABOUT_PULL_QUOTE.attribution}
              </figcaption>
            </figure>
          </FadeInView>

          <div className="mx-auto mt-20 max-w-5xl">
            <FadeInView delay={0.06}>
              <h2 className="text-center font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                What we believe
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-muted sm:text-base">
                Principles we return to when trade-offs get loud — the ones that
                keep programs honest from mobilization to handover.
              </p>
            </FadeInView>
            <div className="mt-12 grid gap-6 sm:grid-cols-3">
              {ABOUT_VALUES.map((item, i) => (
                <FadeInView key={item.title} delay={0.05 + i * 0.05}>
                  <article className="flex h-full flex-col rounded-xl border border-border bg-gradient-to-b from-wash-mid to-transparent p-6 sm:p-7">
                    <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
                      {item.body}
                    </p>
                  </article>
                </FadeInView>
              ))}
            </div>
          </div>

          <FadeInView delay={0.1}>
            <div className="mx-auto mt-20 max-w-2xl rounded-2xl border border-accent/20 bg-accent/5 px-6 py-10 text-center sm:px-10">
              <p className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                Want to write the next chapter with us?
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Whether you are scoping a monitoring program or looking to
                join the team, we would rather start with a real conversation
                than a generic brochure.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
                >
                  Contact
                </Link>
                <Link
                  href="/careers"
                  className="inline-flex items-center justify-center rounded-lg border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover"
                >
                  Careers
                </Link>
              </div>
            </div>
          </FadeInView>
        </div>

        <AboutTeam />
      </div>
    </>
  );
}
