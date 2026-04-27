import { AuthCardMotion } from "@/components/auth/AuthCardMotion";
import { AuthMobileHeroStrip, AuthPanelVisual } from "@/components/marketing/AuthPanelVisual";
import { SITE } from "@/lib/constants";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { Activity, Layers, Shield } from "lucide-react";
import Link from "next/link";

const AUTH_PANEL_IMAGE = IOT_IMAGES.siteEngineering;
const AUTH_PANEL_ALT = "Field engineer reviewing structural monitoring equipment on site";

const highlights = [
  {
    icon: Shield,
    title: "Enterprise-grade",
    text: "SOC-minded workflows and audit-friendly exports.",
  },
  {
    icon: Activity,
    title: "Live telemetry",
    text: "Streaming sensor data with configurable thresholds.",
  },
  {
    icon: Layers,
    title: "Multi-site",
    text: "One pane for dams, bridges, tunnels, and plants.",
  },
] as const;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f7faf9] lg:flex-row">
      <AuthPanelVisual imageSrc={AUTH_PANEL_IMAGE} imageAlt={AUTH_PANEL_ALT}>
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-xl outline-offset-4 ring-offset-[#04342c] focus-visible:ring-2 focus-visible:ring-[#5dcaa5]/60"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur-sm">
            T
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white/95">
            {SITE.name.toLowerCase()}
          </span>
        </Link>

        <div className="flex flex-1 flex-col justify-center py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#7dd4b8]">Client platform</p>
          <h2
            className="mt-3 max-w-[20rem] font-semibold leading-[1.12] tracking-tight text-white"
            style={{ fontSize: "clamp(1.75rem,3.2vw,2.65rem)" }}
          >
            One login.
            <br />
            <span className="text-[#b8f0dc]">Full stack visibility.</span>
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/72">
            Instrumentation, ingestion, and analysis for teams who own structural and geotechnical risk.
          </p>

          <ul className="mt-9 max-w-sm space-y-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-3 backdrop-blur-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0f6e56]/80 text-[#d4f7ea] ring-1 ring-white/10">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </span>
                <span>
                  <span className="block text-[13px] font-semibold text-white">{title}</span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-white/60">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-10 grid max-w-sm grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur-sm">
              <p className="text-2xl font-bold tabular-nums tracking-tight text-white">2,400+</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/45">Sites</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur-sm">
              <p className="text-2xl font-bold tabular-nums tracking-tight text-white">99.9%</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-white/45">Uptime SLA</p>
            </div>
          </div>
        </div>
      </AuthPanelVisual>

      <div className="relative flex flex-1 flex-col items-center justify-center overflow-x-hidden px-6 py-14 lg:px-12 lg:py-16">
        <div
          className="pointer-events-none absolute right-0 top-[8%] h-[min(52vh,440px)] w-[min(92vw,520px)] translate-x-[18%] rounded-full bg-[#5dcaa5]/16 blur-[100px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-[5%] left-0 h-72 w-72 -translate-x-[35%] rounded-full bg-[#0f6e56]/12 blur-[90px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[min(70vh,560px)] w-[min(100vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e1f5ee]/50 blur-[80px]"
          aria-hidden
        />
        <Link href="/" className="relative z-[1] mb-6 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#04342c] text-sm font-bold text-white">
            T
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-[#04342c]">
            {SITE.name.toLowerCase()}
          </span>
        </Link>

        <div className="relative z-[1] w-full max-w-md">
          <AuthMobileHeroStrip imageSrc={AUTH_PANEL_IMAGE} imageAlt={AUTH_PANEL_ALT} />
        </div>

        <div className="relative z-[1] w-full max-w-md sm:max-w-lg">
          <AuthCardMotion>{children}</AuthCardMotion>
        </div>

        <p className="relative z-[1] mt-8 text-center text-[11px] text-[#04342c]/45">
          <Link href="/privacy" className="underline-offset-2 hover:text-[#0f6e56] hover:underline">
            Privacy
          </Link>
          <span className="mx-2">·</span>
          <Link href="/terms" className="underline-offset-2 hover:text-[#0f6e56] hover:underline">
            Terms
          </Link>
        </p>
      </div>
    </div>
  );
}
