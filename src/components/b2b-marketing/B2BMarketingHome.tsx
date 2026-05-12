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
import { TESTIMONIALS } from "@/lib/testogauge-content";

function HeroGridSvg() {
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
            stroke="rgba(37,99,235,0.07)"
            strokeWidth="0.6"
          />
        </pattern>
      </defs>
      <rect width="1200" height="640" fill="url(#b2bHeroGrid)" className="b2b-hero-grid" />
    </svg>
  );
}

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#60a5fa]/40 bg-[#dbeafe]/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1d4ed8]">
      <span className="relative flex h-1.5 w-1.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3b82f6] opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
      </span>
      Monitoring live across 500+ locations
    </span>
  );
}

function TrustStrip() {
  const items = ["No IT setup required", "Alerts in under 5 minutes", "Cancel anytime"];
  return (
    <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
      {items.map((item) => (
        <span key={item} className="flex items-center gap-1.5 text-xs text-[#0f172a]/55">
          <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 shrink-0 text-[#2563eb]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M2 7l3.5 3.5L12 3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {item}
        </span>
      ))}
    </div>
  );
}

function DashboardMockup() {
  const chartBars = [28, 42, 35, 60, 46, 72, 52, 80, 58, 75, 52, 88];
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-br from-[#2563eb]/6 to-[#60a5fa]/4 blur-xl" aria-hidden />
      <div className="relative overflow-hidden rounded-2xl border border-[#0f172a]/10 bg-white shadow-[0_24px_64px_rgba(15,23,42,0.16),0_4px_16px_rgba(15,23,42,0.08)]">
        {/* Window chrome */}
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
          <div className="flex gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <div className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <div className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <div className="flex flex-1 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-slate-300" />
            <div className="h-1.5 w-32 rounded-full bg-slate-200" />
          </div>
          <div className="flex gap-1">
            <div className="h-4 w-6 rounded bg-slate-200" />
            <div className="h-4 w-6 rounded bg-slate-200" />
          </div>
        </div>

        {/* App shell */}
        <div className="flex" style={{ height: "336px" }}>
          {/* Sidebar */}
          <div className="flex w-[120px] shrink-0 flex-col bg-[#0f172a] p-2.5">
            <div className="mb-3 flex items-center gap-2 px-1.5">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#2563eb] text-[9px] font-black text-white">E</div>
              <div className="h-2 w-12 rounded-full bg-white/20" />
            </div>
            <div className="mb-1.5 h-1.5 w-8 rounded-full bg-white/15 px-1" />
            {[
              { active: true, w: 56 },
              { active: false, w: 44 },
              { active: false, w: 50 },
              { active: false, w: 38 },
              { active: false, w: 48 },
            ].map((item, i) => (
              <div
                key={i}
                className={`mb-0.5 flex items-center gap-2 rounded-lg px-2 py-1.5 ${item.active ? "bg-white/10 ring-1 ring-white/8" : ""}`}
              >
                <div className={`h-2.5 w-2.5 shrink-0 rounded-sm ${item.active ? "bg-[#60a5fa]" : "bg-white/25"}`} />
                <div
                  className={`h-1.5 rounded-full ${item.active ? "bg-white/65" : "bg-white/20"}`}
                  style={{ width: `${item.w}%` }}
                />
              </div>
            ))}
            <div className="my-2.5 h-px bg-white/10" />
            <div className="mb-1.5 h-1.5 w-10 rounded-full bg-white/15" />
            {[{ w: 52 }, { w: 44 }, { w: 58 }].map((item, i) => (
              <div key={i} className="mb-0.5 flex items-center gap-2 rounded-lg px-2 py-1.5">
                <div className="h-2.5 w-2.5 shrink-0 rounded-sm bg-white/20" />
                <div className="h-1.5 rounded-full bg-white/18" style={{ width: `${item.w}%` }} />
              </div>
            ))}
            <div className="mt-auto border-t border-white/8 pt-2">
              <div className="flex items-center gap-2 rounded-lg bg-white/6 px-2 py-2">
                <div className="h-5 w-5 shrink-0 rounded-md bg-gradient-to-br from-[#2563eb] to-[#1d4ed8]" />
                <div className="flex-1 space-y-1">
                  <div className="h-1.5 w-full rounded-full bg-white/25" />
                  <div className="h-1 w-10 rounded-full bg-white/15" />
                </div>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="flex flex-1 flex-col overflow-hidden bg-[#f8fafc] p-3.5">
            {/* Page header */}
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="h-3 w-16 rounded-full bg-slate-300" />
                <div className="mt-1 h-2 w-28 rounded-full bg-slate-200" />
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-[#60a5fa]/35 bg-[#dbeafe]/80 px-2.5 py-1">
                <div className="h-1.5 w-1.5 rounded-full bg-[#3b82f6] opacity-90" style={{ boxShadow: "0 0 4px rgba(59,130,246,0.8)" }} />
                <div className="h-1.5 w-10 rounded-full bg-[#2563eb]/35" />
              </div>
            </div>

            {/* KPI cards */}
            <div className="mb-2.5 grid grid-cols-3 gap-2">
              {[
                { top: "from-[#2563eb] to-[#3b82f6]", valW: "w-7", sub: "w-10" },
                { top: "from-emerald-500 to-emerald-400", valW: "w-9", sub: "w-12" },
                { top: "from-amber-500 to-amber-400", valW: "w-4", sub: "w-8" },
              ].map((card, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className={`h-0.5 bg-gradient-to-r ${card.top}`} />
                  <div className="p-2.5">
                    <div className="h-1.5 w-14 rounded-full bg-slate-200" />
                    <div className={`mt-2 h-5 ${card.valW} rounded-md bg-slate-800`} />
                    <div className={`mt-1.5 h-1 ${card.sub} rounded-full bg-slate-100`} />
                  </div>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div className="mb-2 overflow-hidden rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between">
                <div className="h-2 w-24 rounded-full bg-slate-200" />
                <div className="flex gap-2">
                  <div className="h-2 w-8 rounded-full bg-[#dbeafe]" />
                  <div className="h-2 w-8 rounded-full bg-slate-100" />
                </div>
              </div>
              <div className="flex h-[72px] items-end gap-0.5 px-1">
                {chartBars.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-sm transition-all"
                    style={{
                      height: `${h}%`,
                      background:
                        i === chartBars.length - 1
                          ? "#2563eb"
                          : i >= chartBars.length - 3
                          ? `rgba(37,99,235,${0.35 + (i - (chartBars.length - 3)) * 0.15})`
                          : `rgba(37,99,235,${0.1 + i * 0.02})`,
                    }}
                  />
                ))}
              </div>
              <div className="mt-1.5 flex justify-between px-1">
                {["Jan", "Mar", "May", "Jul", "Sep", "Nov"].map((m) => (
                  <div key={m} className="h-1.5 w-5 rounded-full bg-slate-100" />
                ))}
              </div>
            </div>

            {/* Device rows */}
            <div className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
              <div className="mb-1.5 h-2 w-20 rounded-full bg-slate-200" />
              {[
                { dot: "bg-emerald-400", w1: "w-24", w2: "w-10" },
                { dot: "bg-emerald-400", w1: "w-20", w2: "w-12" },
                { dot: "bg-amber-400", w1: "w-28", w2: "w-8" },
              ].map((row, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-2 py-1.5 ${i > 0 ? "border-t border-slate-100" : ""}`}
                >
                  <div className={`h-2 w-2 shrink-0 rounded-full ${row.dot}`} />
                  <div className={`h-1.5 ${row.w1} rounded-full bg-slate-100`} />
                  <div className="ml-auto">
                    <div className={`h-4 ${row.w2} rounded-full bg-[#dbeafe]`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectorIcon({ href }: { href: string }) {
  const cls = "h-8 w-8 text-[#2563eb]";

  if (href.includes("restaurants")) {
    return (
      <svg className={cls} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <path d="M8 4v10a4 4 0 008 0V4" />
        <line x1="12" y1="4" x2="12" y2="28" />
        <path d="M20 4c4 0 6 2 6 6s-2 6-6 6" />
        <line x1="20" y1="16" x2="20" y2="28" />
      </svg>
    );
  }
  if (href.includes("pharmac")) {
    return (
      <svg className={cls} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <rect x="10" y="4" width="12" height="24" rx="3" />
        <line x1="13" y1="12" x2="19" y2="12" />
        <line x1="16" y1="9" x2="16" y2="15" />
        <line x1="13" y1="20" x2="19" y2="20" />
      </svg>
    );
  }
  if (href.includes("cold-storage")) {
    return (
      <svg className={cls} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <line x1="16" y1="3" x2="16" y2="29" />
        <line x1="3" y1="16" x2="29" y2="16" />
        <line x1="6.5" y1="6.5" x2="25.5" y2="25.5" />
        <line x1="25.5" y1="6.5" x2="6.5" y2="25.5" />
        <circle cx="16" cy="16" r="4" />
      </svg>
    );
  }
  if (href.includes("warehouse")) {
    return (
      <svg className={cls} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <path d="M3 14L16 5l13 9v13H3V14z" />
        <rect x="12" y="20" width="8" height="8" />
      </svg>
    );
  }
  if (href.includes("server")) {
    return (
      <svg className={cls} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <rect x="4" y="6" width="24" height="7" rx="2" />
        <rect x="4" y="18" width="24" height="7" rx="2" />
        <circle cx="23" cy="9.5" r="1.5" fill="currentColor" />
        <circle cx="23" cy="21.5" r="1.5" fill="currentColor" />
      </svg>
    );
  }
  if (href.includes("greenhouse")) {
    return (
      <svg className={cls} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
        <path d="M16 28V14" />
        <path d="M16 22c0-6 6-10 6-10s-1 6-6 10z" />
        <path d="M16 18c0-5-6-9-6-9s1 5 6 9z" />
        <path d="M5 28h22" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <circle cx="16" cy="16" r="10" />
      <circle cx="16" cy="16" r="4" />
    </svg>
  );
}

function ProjectVisual({ slug }: { slug: string }) {
  if (slug === "restaurant") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden>
        <rect x="70" y="18" width="210" height="175" rx="12" fill="#dbeafe" opacity="0.85" />
        <rect x="70" y="18" width="210" height="175" rx="12" fill="none" stroke="#1d4ed8" strokeWidth="1.4" opacity="0.45" />
        <line x1="70" y1="105" x2="280" y2="105" stroke="#1d4ed8" strokeWidth="0.8" opacity="0.28" />
        <rect x="264" y="50" width="5" height="30" rx="2.5" fill="#1d4ed8" opacity="0.38" />
        <rect x="264" y="113" width="5" height="28" rx="2.5" fill="#1d4ed8" opacity="0.38" />
        <rect x="98" y="40" width="126" height="46" rx="7" fill="white" opacity="0.92" />
        <rect x="98" y="40" width="126" height="46" rx="7" fill="none" stroke="#1d4ed8" strokeWidth="0.7" opacity="0.28" />
        <rect x="111" y="50" width="5" height="22" rx="2.5" fill="#1d4ed8" opacity="0.35" />
        <circle cx="113.5" cy="75" r="4" fill="#60a5fa" opacity="0.7" />
        <rect x="111" y="60" width="5" height="13" rx="1" fill="#60a5fa" opacity="0.6" />
        <circle cx="138" cy="55" r="2.5" fill="#60a5fa" />
        <circle cx="148" cy="55" r="2.5" fill="#60a5fa" opacity="0.5" />
        <circle cx="158" cy="55" r="2.5" fill="#60a5fa" opacity="0.3" />
        <rect x="98" y="120" width="158" height="6" rx="3" fill="#bfdbfe" />
        <rect x="98" y="120" width="95" height="6" rx="3" fill="#60a5fa" />
        <rect x="98" y="148" width="158" height="30" rx="6" fill="white" opacity="0.85" />
        <circle cx="118" cy="163" r="7" fill="#60a5fa" opacity="0.25" />
        <path d="M113 163l3.5 3.5 5.5-5.5" stroke="#1d4ed8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="320" cy="72" r="12" fill="#60a5fa" opacity="0.18" />
        <circle cx="320" cy="72" r="6" fill="#60a5fa" opacity="0.85" />
        <circle cx="350" cy="138" r="10" fill="#60a5fa" opacity="0.15" />
        <circle cx="350" cy="138" r="5" fill="#60a5fa" opacity="0.75" />
        <line x1="280" y1="75" x2="314" y2="73" stroke="#60a5fa" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
        <line x1="280" y1="135" x2="345" y2="137" stroke="#60a5fa" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
      </svg>
    );
  }

  if (slug === "pharmacy") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden>
        <rect x="95" y="12" width="185" height="190" rx="10" fill="#dbeafe" opacity="0.8" />
        <rect x="95" y="12" width="185" height="190" rx="10" fill="none" stroke="#1d4ed8" strokeWidth="1.4" opacity="0.4" />
        <line x1="110" y1="78" x2="265" y2="78" stroke="#1d4ed8" strokeWidth="0.8" opacity="0.22" />
        <line x1="110" y1="130" x2="265" y2="130" stroke="#1d4ed8" strokeWidth="0.8" opacity="0.22" />
        {[122, 138, 154, 170, 186, 202, 218, 234].map((x) => (
          <g key={x}>
            <rect x={x} y={52} width={9} height={22} rx={3} fill="#60a5fa" opacity={0.55} />
            <rect x={x + 1} y={50} width={7} height={5} rx={1.5} fill="#1d4ed8" opacity={0.3} />
          </g>
        ))}
        {[122, 138, 154, 170, 186, 202].map((x) => (
          <g key={x}>
            <rect x={x} y={100} width={9} height={26} rx={3} fill="#1d4ed8" opacity={0.28} />
            <rect x={x + 1} y={98} width={7} height={5} rx={1.5} fill="#1d4ed8" opacity={0.2} />
          </g>
        ))}
        <rect x="110" y="142" width="155" height="44" rx="7" fill="white" opacity="0.9" />
        <rect x="110" y="142" width="155" height="44" rx="7" fill="none" stroke="#60a5fa" strokeWidth="0.8" opacity="0.5" />
        <circle cx="134" cy="164" r="9" fill="#60a5fa" opacity="0.25" />
        <path d="M128 164l4 4 7-7" stroke="#1d4ed8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x="155" y="148" width="30" height="3" rx="1.5" fill="#1d4ed8" opacity="0.2" />
        <rect x="155" y="155" width="22" height="3" rx="1.5" fill="#1d4ed8" opacity="0.15" />
        <rect x="155" y="162" width="26" height="3" rx="1.5" fill="#1d4ed8" opacity="0.18" />
        <rect x="155" y="169" width="18" height="3" rx="1.5" fill="#1d4ed8" opacity="0.13" />
        <circle cx="326" cy="105" r="11" fill="#60a5fa" opacity="0.18" />
        <circle cx="326" cy="105" r="5.5" fill="#60a5fa" opacity="0.88" />
        <line x1="280" y1="105" x2="320" y2="105" stroke="#60a5fa" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
      </svg>
    );
  }

  if (slug === "warehouse") {
    return (
      <svg viewBox="0 0 400 220" className="h-full w-full" aria-hidden>
        <rect x="22" y="38" width="356" height="155" rx="7" fill="none" stroke="#1d4ed8" strokeWidth="1.4" opacity="0.35" />
        <line x1="141" y1="38" x2="141" y2="193" stroke="#1d4ed8" strokeWidth="1" strokeDasharray="5 4" opacity="0.28" />
        <line x1="260" y1="38" x2="260" y2="193" stroke="#1d4ed8" strokeWidth="1" strokeDasharray="5 4" opacity="0.28" />
        <rect x="22" y="38" width="119" height="155" rx="7" fill="#60a5fa" opacity="0.13" />
        <rect x="141" y="38" width="119" height="155" fill="#dbeafe" opacity="0.5" />
        <rect x="260" y="38" width="118" height="155" rx="7" fill="#60a5fa" opacity="0.08" />
        <rect x="36" y="52" width="94" height="18" rx="4" fill="#60a5fa" opacity="0.32" />
        <rect x="155" y="52" width="94" height="18" rx="4" fill="#60a5fa" opacity="0.22" />
        <rect x="274" y="52" width="94" height="18" rx="4" fill="#1d4ed8" opacity="0.16" />
        <rect x="43" y="57" width="55" height="5" rx="2.5" fill="#1d4ed8" opacity="0.3" />
        <rect x="162" y="57" width="55" height="5" rx="2.5" fill="#1d4ed8" opacity="0.25" />
        <rect x="281" y="57" width="55" height="5" rx="2.5" fill="#1d4ed8" opacity="0.22" />
        <circle cx="82" cy="125" r="14" fill="#60a5fa" opacity="0.18" />
        <circle cx="82" cy="125" r="7" fill="#60a5fa" />
        <circle cx="200" cy="115" r="14" fill="#60a5fa" opacity="0.15" />
        <circle cx="200" cy="115" r="7" fill="#60a5fa" opacity="0.85" />
        <circle cx="318" cy="128" r="14" fill="#60a5fa" opacity="0.12" />
        <circle cx="318" cy="128" r="7" fill="#60a5fa" opacity="0.7" />
        <line x1="89" y1="125" x2="193" y2="117" stroke="#60a5fa" strokeWidth="1" strokeDasharray="5 4" opacity="0.45" />
        <line x1="207" y1="117" x2="311" y2="126" stroke="#60a5fa" strokeWidth="1" strokeDasharray="5 4" opacity="0.45" />
        <rect x="52" y="155" width="58" height="24" rx="5" fill="white" opacity="0.9" />
        <rect x="52" y="155" width="58" height="24" rx="5" fill="none" stroke="#60a5fa" strokeWidth="0.7" opacity="0.5" />
        <rect x="171" y="145" width="58" height="24" rx="5" fill="white" opacity="0.9" />
        <rect x="171" y="145" width="58" height="24" rx="5" fill="none" stroke="#60a5fa" strokeWidth="0.7" opacity="0.5" />
        <rect x="289" y="158" width="58" height="24" rx="5" fill="white" opacity="0.9" />
        <rect x="289" y="158" width="58" height="24" rx="5" fill="none" stroke="#60a5fa" strokeWidth="0.7" opacity="0.5" />
        {[63, 182, 300].map((x, i) => (
          <g key={x}>
            <rect x={x} y={162 + (i === 0 ? 0 : i === 1 ? -10 : 3)} width={36} height={4} rx={2} fill="#1d4ed8" opacity={0.22} />
            <rect x={x} y={169 + (i === 0 ? 0 : i === 1 ? -10 : 3)} width={26} height={4} rx={2} fill="#1d4ed8" opacity={0.15} />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 220" className="h-full w-full text-[#2563eb]" aria-hidden>
      <circle cx="200" cy="110" r="55" fill="currentColor" opacity="0.08" />
      <circle cx="200" cy="110" r="35" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
      <circle cx="200" cy="110" r="18" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.25" />
      <circle cx="200" cy="110" r="7" fill="#60a5fa" />
      <circle cx="200" cy="110" r="14" fill="none" stroke="#60a5fa" strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

export function B2BMarketingHome() {
  return (
    <>
      {/* ── Hero ── */}
      <B2BSection
        variant="surface"
        pad="lg"
        contain={false}
        className="relative overflow-hidden border-b border-[#0f172a]/8"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-[#f0f7ff] to-[#dbeafe]/55"
          aria-hidden
        />
        <HeroGridSvg />
        <B2BContainer className="relative z-10">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16 xl:gap-20">
            {/* Text column */}
            <div>
              <LiveBadge />
              <h1 className="mt-5 font-[family-name:var(--font-b2b-display)] text-4xl font-semibold leading-[1.09] tracking-tight text-[#0f172a] sm:text-5xl lg:text-6xl">
                Real-Time Environmental Monitoring for Commercial Spaces
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#0f172a]/60 sm:text-lg">
                Monitor temperature, humidity, and environmental conditions across your locations to prevent product loss, reduce risk, and stay compliant — 24/7.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-7 py-3 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(37,99,235,0.35)] transition-all duration-200 hover:bg-[#1d4ed8] hover:shadow-[0_6px_28px_rgba(37,99,235,0.45)]"
                >
                  View live demo
                  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                    <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
                <Link
                  href={B2B_BRAND.ctaQuote.href}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#0f172a]/20 bg-white px-7 py-3 text-sm font-semibold text-[#0f172a] shadow-sm transition-all duration-200 hover:border-[#2563eb]/40 hover:shadow-md"
                >
                  Start monitoring
                </Link>
              </div>
              <TrustStrip />
            </div>

            {/* Dashboard mockup column */}
            <div className="hidden lg:block">
              <DashboardMockup />
            </div>
          </div>
        </B2BContainer>
      </B2BSection>

      {/* ── Stats bar ── */}
      <B2BSection
        variant="white"
        pad="none"
        className="relative z-10 -mt-10 rounded-t-2xl border-x border-t border-[#0f172a]/8 py-10 shadow-[0_12px_40px_rgba(15,23,42,0.07)] sm:-mt-12 sm:py-12"
      >
        <div className="grid grid-cols-2 divide-y divide-[#0f172a]/8 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {B2B_HOME_STATS.map((s) => (
            <div key={s.label} className="flex justify-center px-3 py-8 sm:px-4 sm:py-6">
              <B2BStat value={s.value} label={s.label} />
            </div>
          ))}
        </div>
      </B2BSection>

      {/* ── Industries ── */}
      <B2BSection variant="warm" pad="md">
        <B2BSectionHeading
          eyebrow="Industries"
          title="Who we monitor for"
          description="Commercial businesses that depend on temperature, humidity, and environmental control to protect products, assets, and compliance."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {B2B_HOME_SECTORS.map((s) => (
            <Link key={s.title} href={s.href} className="group block">
              <B2BCard className="h-full transition-colors duration-200 group-hover:bg-white">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#dbeafe] transition-all duration-200 group-hover:scale-105 group-hover:bg-[#60a5fa]/25 group-hover:shadow-sm">
                  <SectorIcon href={s.href} />
                </div>
                <h3 className="font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a]">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#0f172a]/60">{s.blurb}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2563eb] transition-colors group-hover:text-[#0f172a]">
                  View industry
                  <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M2 6h8M6 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </B2BCard>
            </Link>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/industries"
            className="text-sm font-semibold text-[#2563eb] underline-offset-4 transition-colors hover:text-[#0f172a] hover:underline"
          >
            View all industries →
          </Link>
        </div>
      </B2BSection>

      {/* ── Platform stack ── */}
      <B2BSection variant="white" pad="md">
        <B2BSectionHeading
          eyebrow="Platform"
          title="A complete monitoring system"
          description="WiFi sensor devices, cloud platform, and automated alerts — everything you need out of the box, no IT setup required."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {B2B_STACK.map((c, i) => (
            <B2BCard key={c.n} className="relative overflow-hidden">
              <div className="pointer-events-none absolute right-4 top-4 font-[family-name:var(--font-b2b-display)] text-5xl font-bold text-[#0f172a]/[0.04] select-none">
                {c.n}
              </div>
              <p className="text-xs font-bold text-[#2563eb]">{c.n}</p>
              <h3 className="mt-2 font-[family-name:var(--font-b2b-display)] text-lg font-semibold text-[#0f172a]">
                {c.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#0f172a]/60">{c.body}</p>
              {i < B2B_STACK.length - 1 && (
                <div className="mt-4 hidden h-px w-full bg-gradient-to-r from-[#60a5fa]/30 to-transparent lg:block" />
              )}
            </B2BCard>
          ))}
        </div>
      </B2BSection>

      {/* ── Case studies ── */}
      <B2BSection variant="warm" pad="md">
        <B2BSectionHeading
          eyebrow="Case Studies"
          title="How businesses use EnviroWatch"
          description="Real monitoring setups across restaurants, pharmacies, warehouses, and more."
        />
        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-stretch">
          {B2B_HOME_PROJECTS.filter((p) => p.size === "large").map((p) => (
            <Link key={p.slug} href={p.href} className="group block min-h-[220px] flex-[1.4] lg:min-h-[260px]">
              <B2BCard className="flex h-full min-h-[220px] flex-col overflow-hidden p-0 transition-colors duration-200 group-hover:bg-white lg:min-h-[260px] lg:flex-row">
                <div className="h-44 shrink-0 bg-[#dbeafe]/60 lg:h-auto lg:w-[46%]">
                  <ProjectVisual slug={p.slug} />
                </div>
                <div className="flex flex-1 flex-col p-5 lg:py-6">
                  <h3 className="font-[family-name:var(--font-b2b-display)] text-xl font-semibold text-[#0f172a]">
                    {p.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-[#0f172a]/60">{p.blurb}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2563eb] transition-colors group-hover:text-[#0f172a]">
                    Read story
                    <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M2 6h8M6 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </div>
              </B2BCard>
            </Link>
          ))}
          <div className="flex flex-1 flex-col gap-4 lg:max-w-sm">
            {B2B_HOME_PROJECTS.filter((p) => p.size === "small").map((p) => (
              <Link key={p.slug} href={p.href} className="group block flex-1">
                <B2BCard className="flex h-full min-h-[140px] flex-col overflow-hidden p-0 transition-colors duration-200 group-hover:bg-white sm:flex-row lg:min-h-0">
                  <div className="h-28 w-full shrink-0 bg-[#dbeafe]/60 sm:h-auto sm:w-36">
                    <ProjectVisual slug={p.slug} />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a]">
                      {p.title}
                    </h3>
                    <p className="mt-1 flex-1 text-xs text-[#0f172a]/60">{p.blurb}</p>
                    <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-[#2563eb] transition-colors group-hover:text-[#0f172a]">
                      Overview →
                    </span>
                  </div>
                </B2BCard>
              </Link>
            ))}
          </div>
        </div>
      </B2BSection>

      {/* ── Testimonials ── */}
      <B2BSection variant="white" pad="md" className="border-y border-[#0f172a]/8">
        <B2BSectionHeading
          eyebrow="Customer Stories"
          title="Protecting businesses across Canada"
          description="Real feedback from facility managers, business owners, and operations teams."
          align="center"
        />
        <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="b2b-card flex flex-col rounded-xl bg-white p-6 shadow-[0_2px_16px_rgba(15,23,42,0.06)]">
              <svg className="mb-3 h-6 w-6 text-[#60a5fa]" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M4.583 17.321C3.553 16.227 3 15 3 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179zm10 0C13.553 16.227 13 15 13 13.011c0-3.5 2.457-6.637 6.03-8.188l.893 1.378c-3.335 1.804-3.987 4.145-4.247 5.621.537-.278 1.24-.375 1.929-.311 1.804.167 3.226 1.648 3.226 3.489a3.5 3.5 0 01-3.5 3.5c-1.073 0-2.099-.49-2.748-1.179z" />
              </svg>
              <p className="flex-1 text-sm leading-relaxed text-[#0f172a]/70">{t.quote}</p>
              <div className="mt-5 flex items-center gap-3 border-t border-[#0f172a]/8 pt-4">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ background: t.color }}
                >
                  {t.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0f172a]">{t.author}</p>
                  <p className="text-xs text-[#0f172a]/45">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </B2BSection>

      {/* ── News + Podcast ── */}
      <B2BSection variant="warm" pad="md">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <B2BSectionHeading eyebrow="News" title="Latest updates" />
            <ul className="mt-6 space-y-3">
              {B2B_HOME_NEWS.map((n) => (
                <li key={n.title}>
                  <Link
                    href={n.href}
                    className="group block rounded-xl border border-[#0f172a]/10 bg-white p-4 transition-colors duration-200 hover:border-[#2563eb]/35"
                  >
                    <p className="text-xs font-medium uppercase tracking-wider text-[#2563eb]">{n.date}</p>
                    <p className="mt-1 text-sm font-semibold text-[#0f172a] transition-colors group-hover:text-[#2563eb]">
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
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#dbeafe]">
                <svg className="h-5 w-5 text-[#2563eb]" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M8 5.14v14l11-7-11-7z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[#0f172a]/75">{B2B_HOME_PODCAST.episode}</p>
              <Link
                href={B2B_HOME_PODCAST.href}
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#2563eb] underline-offset-4 hover:underline"
              >
                Listen in resources
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M2 6h8M6 2l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </B2BCard>
          </div>
        </div>
      </B2BSection>

      {/* ── Platform features badges ── */}
      <B2BSection variant="white" pad="md">
        <B2BSectionHeading
          eyebrow="Platform Features"
          title="Everything included"
          align="center"
        />
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-3 sm:gap-4">
          {B2B_CERTS.map((c) => (
            <span
              key={c}
              className="flex items-center gap-2 rounded-xl border border-[#0f172a]/10 bg-[#f8fafc] px-4 py-2.5 text-xs font-semibold text-[#0f172a]/75 transition-colors hover:border-[#60a5fa]/50 hover:bg-[#dbeafe]/60"
            >
              <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 shrink-0 text-[#3b82f6]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M2 7l3.5 3.5L12 3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {c}
            </span>
          ))}
        </div>
      </B2BSection>

      <B2BCTABanner
        title="Start monitoring your commercial spaces today"
        subtitle="Set up in minutes. Alerts active from day one. No IT infrastructure required."
        primary={{ label: "Start monitoring", href: "/sign-up" }}
        secondary={{ label: "View demo", href: "/dashboard" }}
      />
    </>
  );
}
