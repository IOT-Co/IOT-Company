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
    <div className="relative hidden min-h-[100dvh] flex-col overflow-hidden bg-[#04342c] lg:flex lg:w-[42%] xl:w-[40%]">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#062822] via-[#04342c] to-[#0d4a3c]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_75%_at_0%_-5%,rgba(93,202,165,0.2),transparent_50%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_55%_at_100%_105%,rgba(15,110,86,0.45),transparent_55%)]"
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
        className="pointer-events-none absolute left-0 top-0 h-full w-px bg-gradient-to-b from-[#5dcaa5]/80 via-[#0f6e56]/50 to-transparent"
        aria-hidden
      />

      <div className="relative z-10 flex min-h-[100dvh] flex-1 flex-col">
        <div className="flex min-h-0 flex-1 flex-col px-9 py-11 xl:px-11 xl:py-12">{children}</div>

        <div className="relative mx-6 mb-6 mt-2 h-[min(32vh,300px)] min-h-[188px] shrink-0 sm:mx-8 sm:mb-8">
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
              className="absolute inset-0 bg-gradient-to-t from-[#04342c] via-[#04342c]/25 to-transparent"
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
    <div className="relative mb-7 flex h-[9.75rem] w-full overflow-hidden rounded-[1.125rem] border border-[#04342c]/18 shadow-[0_14px_44px_-8px_rgba(4,52,44,0.14)] lg:hidden">
      <div className="relative z-10 flex w-[54%] shrink-0 flex-col justify-center bg-[#04342c] px-4 py-4 sm:px-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.12) 1px,transparent 1px)",
            backgroundSize: "20px 20px",
          }}
          aria-hidden
        />
        <p className="relative text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7dd4b8]">
          Client platform
        </p>
        <p className="relative mt-2 text-sm font-semibold leading-snug tracking-tight text-white">
          Monitoring you can stake decisions on.
        </p>
      </div>
      <div className="relative min-w-0 flex-1">
        <Image src={imageSrc} alt={imageAlt} fill sizes="50vw" className="object-cover object-center" />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#04342c] via-[#04342c]/35 to-transparent"
          aria-hidden
        />
      </div>
    </div>
  );
}
