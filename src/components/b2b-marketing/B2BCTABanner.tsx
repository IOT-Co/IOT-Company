import Link from "next/link";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";

type B2BCTABannerProps = {
  title: string;
  subtitle?: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
};

export function B2BCTABanner({ title, subtitle, primary, secondary }: B2BCTABannerProps) {
  return (
    <section
      className="relative overflow-hidden py-20 sm:py-24"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)" }}
    >
      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden
        style={{
          backgroundImage:
            "linear-gradient(rgba(96,165,250,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(96,165,250,0.07) 1px,transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      {/* Glow blobs */}
      <div
        className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-[#2563eb]/30 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-[#60a5fa]/15 blur-3xl"
        aria-hidden
      />

      <B2BContainer className="relative flex flex-col items-start justify-between gap-10 sm:flex-row sm:items-center">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-b2b-display)] text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/60">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex w-full shrink-0 flex-wrap gap-3 sm:w-auto sm:justify-end">
          <Link
            href={primary.href}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-white px-7 py-3 text-sm font-bold text-[#1d4ed8] shadow-lg transition-all duration-200 hover:bg-[#eff6ff] hover:shadow-xl"
          >
            {primary.label}
          </Link>
          {secondary ? (
            <Link
              href={secondary.href}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-white/20 px-7 py-3 text-sm font-semibold text-white/90 transition-all duration-200 hover:border-white/40 hover:bg-white/10 hover:text-white"
            >
              {secondary.label}
            </Link>
          ) : null}
        </div>
      </B2BContainer>
    </section>
  );
}
