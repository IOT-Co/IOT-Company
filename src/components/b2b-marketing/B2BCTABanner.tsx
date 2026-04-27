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
    <section className="relative overflow-hidden border-y border-[#04342c]/10 bg-[#f1efe8] py-12 text-[#04342c] sm:py-14">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 30%, rgba(93,202,165,0.22) 0, transparent 42%), radial-gradient(circle at 88% 70%, rgba(15,110,86,0.08) 0, transparent 45%)",
        }}
      />
      <B2BContainer className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
        <div className="max-w-2xl">
          <h2 className="font-[family-name:var(--font-b2b-display)] text-xl font-semibold tracking-tight sm:text-2xl lg:text-[1.65rem]">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#04342c]/72">{subtitle}</p>
          ) : null}
        </div>
        <div className="flex w-full flex-shrink-0 flex-wrap gap-3 sm:w-auto sm:justify-end">
          <Link
            href={primary.href}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#04342c] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0f6e56]"
          >
            {primary.label}
          </Link>
          {secondary ? (
            <Link
              href={secondary.href}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#04342c]/22 bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#04342c] transition-colors duration-200 hover:border-[#0f6e56]/40 hover:bg-white"
            >
              {secondary.label}
            </Link>
          ) : null}
        </div>
      </B2BContainer>
    </section>
  );
}
