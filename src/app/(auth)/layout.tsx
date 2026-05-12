import { AuthCardMotion } from "@/components/auth/AuthCardMotion";
import { AuthPanelVisual } from "@/components/marketing/AuthPanelVisual";
import { SITE } from "@/lib/constants";
import { IOT_IMAGES } from "@/lib/marketing-iot-images";
import { Activity, Layers, Shield } from "lucide-react";
import Link from "next/link";

const AUTH_PANEL_IMAGE = IOT_IMAGES.siteEngineering;
const AUTH_PANEL_ALT = "Commercial temperature and humidity monitoring dashboard";

const highlights = [
  {
    icon: Shield,
    title: "Compliance-ready",
    text: "Automated logs and reports for food safety and pharmaceutical audits.",
  },
  {
    icon: Activity,
    title: "24/7 alerts",
    text: "Instant notifications when temperature or humidity thresholds are crossed.",
  },
  {
    icon: Layers,
    title: "Multi-location",
    text: "One dashboard for all your sites, zones, and devices.",
  },
] as const;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 flex overflow-hidden flex-col bg-background lg:flex-row">
      <AuthPanelVisual imageSrc={AUTH_PANEL_IMAGE} imageAlt={AUTH_PANEL_ALT}>
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-xl outline-offset-4 ring-offset-[#0f172a] focus-visible:ring-2 focus-visible:ring-[#60a5fa]/60"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-sm font-bold text-white ring-1 ring-white/20 backdrop-blur-sm">
            E
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white/95">
            {SITE.name.toLowerCase()}
          </span>
        </Link>

        <div className="flex flex-1 flex-col justify-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#93c5fd]">Client platform</p>
          <h2
            className="mt-3 max-w-[20rem] font-semibold leading-[1.12] tracking-tight text-white"
            style={{ fontSize: "clamp(1.65rem,3vw,2.4rem)" }}
          >
            Monitor everything.
            <br />
            <span className="text-[#bfdbfe]">Miss nothing.</span>
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/72">
            Real-time environmental monitoring for restaurants, pharmacies, cold storage, warehouses, and server rooms.
          </p>

          <ul className="mt-5 max-w-sm space-y-2">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 backdrop-blur-sm"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#2563eb]/80 text-[#dbeafe] ring-1 ring-white/10">
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
                </span>
                <span>
                  <span className="block text-[13px] font-semibold text-white">{title}</span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-white/60">{text}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 grid max-w-sm grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 backdrop-blur-sm">
              <p className="text-xl font-bold tabular-nums tracking-tight text-white">500+</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">Locations</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 backdrop-blur-sm">
              <p className="text-xl font-bold tabular-nums tracking-tight text-white">99.9%</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">Uptime SLA</p>
            </div>
          </div>
        </div>
      </AuthPanelVisual>

      <div className="relative flex-1 overflow-y-auto">
        <div
          className="pointer-events-none absolute right-0 top-[8%] h-[min(52vh,440px)] w-[min(92vw,520px)] translate-x-[18%] rounded-full bg-[#60a5fa]/16 blur-[100px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute bottom-[5%] left-0 h-72 w-72 -translate-x-[35%] rounded-full bg-[#2563eb]/12 blur-[90px]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[min(70vh,560px)] w-[min(100vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#dbeafe]/50 blur-[80px]"
          aria-hidden
        />

        <div className="relative z-[1] flex min-h-full flex-col items-center justify-center px-6 py-5 lg:px-12 lg:py-8">
          <Link href="/" className="mb-4 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f172a] text-sm font-bold text-white">
              E
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[#0f172a]">
              {SITE.name.toLowerCase()}
            </span>
          </Link>

          <div className="w-full max-w-md sm:max-w-lg">
            <AuthCardMotion>{children}</AuthCardMotion>
          </div>

          <p className="mt-4 text-center text-[11px] text-[#0f172a]/45">
            <Link href="/privacy" className="underline-offset-2 hover:text-[#2563eb] hover:underline">
              Privacy
            </Link>
            <span className="mx-2">·</span>
            <Link href="/terms" className="underline-offset-2 hover:text-[#2563eb] hover:underline">
              Terms
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
