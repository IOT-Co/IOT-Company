import { FadeInView } from "@/components/ui/Motion";

export function BrandStatement() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Engineering intelligence
          </p>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Built for teams who own structural safety
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
            TESTOGAUGE is a precision monitoring company. We equip engineers,
            project teams, and infrastructure operators with instrumentation
            and data workflows that reveal movement, pressure, strain, and
            crack response—so risk is visible early and performance is
            understood over the full life of the asset.
          </p>
        </FadeInView>
      </div>
    </section>
  );
}
