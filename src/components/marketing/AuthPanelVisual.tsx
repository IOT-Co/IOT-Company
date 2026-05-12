import Image from "next/image";
import type { ReactNode } from "react";
import { SITE } from "@/lib/constants";

type AuthPanelVisualProps = {
  imageSrc: string;
  imageAlt: string;
  children: ReactNode;
};

/**
 * Desktop auth left column: deep brand panel with mesh accents and a bottom “viewport” photo.
 */
export function AuthPanelVisual({ imageSrc, imageAlt, children }: AuthPanelVisualProps) {
  return (
    <div className="relative hidden h-full flex-col overflow-hidden bg-[#0f172a] lg:flex lg:w-[42%] xl:w-[40%]">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060d1f] via-[#0f172a] to-[#0c1233]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_75%_at_0%_-5%,rgba(96,165,250,0.2),transparent_50%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_55%_at_100%_105%,rgba(37,99,235,0.4),transparent_55%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.55) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.55) 1px,transparent 1px)",
          backgroundSize: "36px 36px",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-0 top-0 h-full w-px bg-gradient-to-b from-[#60a5fa]/80 via-[#2563eb]/50 to-transparent"
        aria-hidden
      />

      <div className="relative z-10 flex h-full flex-col">
        <div className="flex min-h-0 flex-1 flex-col px-9 py-7 xl:px-11 xl:py-8">{children}</div>

        <div className="relative mx-6 mb-4 h-[min(26vh,220px)] min-h-[140px] shrink-0 sm:mx-8">
          <div className="relative h-full w-full overflow-hidden rounded-2xl ring-1 ring-white/12 shadow-[0_28px_64px_rgba(0,0,0,0.42)]">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 0px, 40vw"
              className="object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/25 to-transparent"
              aria-hidden
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
              <p className="max-w-[14rem] text-[11px] leading-relaxed text-white/75">
                Field-ready hardware and cloud analytics in one platform.
              </p>
              <p className="shrink-0 text-[10px] font-medium tracking-wide text-white/45">
                © {new Date().getFullYear()} {SITE.name}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type AuthMobileHeroStripProps = {
  imageSrc: string;
  imageAlt: string;
};

/** Mobile: split teal panel + photography (matches desktop left column language). */
export function AuthMobileHeroStrip({ imageSrc, imageAlt }: AuthMobileHeroStripProps) {
  return (
    <div className="relative mb-7 flex h-[9.75rem] w-full overflow-hidden rounded-[1.125rem] border border-[#0f172a]/18 shadow-[0_14px_44px_-8px_rgba(15,23,42,0.14)] lg:hidden">
      <div className="relative z-10 flex w-[54%] shrink-0 flex-col justify-center bg-[#0f172a] px-4 py-4 sm:px-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.12) 1px,transparent 1px)",
            backgroundSize: "20px 20px",
          }}
          aria-hidden
        />
        <p className="relative text-[10px] font-semibold uppercase tracking-[0.2em] text-[#93c5fd]">
          Client platform
        </p>
        <p className="relative mt-2 text-sm font-semibold leading-snug tracking-tight text-white">
          Monitoring you can stake decisions on.
        </p>
      </div>
      <div className="relative min-w-0 flex-1">
        <Image src={imageSrc} alt={imageAlt} fill sizes="50vw" className="object-cover object-center" />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0f172a] via-[#0f172a]/35 to-transparent"
          aria-hidden
        />
      </div>
    </div>
  );
}
