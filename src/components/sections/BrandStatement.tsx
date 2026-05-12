import { FadeInView } from "@/components/ui/Motion";

export function BrandStatement() {
  return (
    <section className="relative overflow-hidden border-t border-border py-24 sm:py-28">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(37,99,235,0.06),transparent)]" aria-hidden />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#2563eb]/20 bg-[#dbeafe]/70 px-4 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2563eb]">Environmental intelligence</span>
          </span>
          <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Built for businesses that can&apos;t afford surprises
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
            EnviroWatch is a commercial environmental monitoring company. We
            equip facility managers, business owners, and operations teams with
            sensors and smart alerting that reveal temperature excursions,
            humidity drift, and equipment faults before they become costly
            incidents—protecting inventory, compliance, and uptime around the clock.
          </p>
        </FadeInView>
      </div>
    </section>
  );
}
