import Link from "next/link";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";
import { B2B_BRAND } from "@/lib/b2b-marketing/site";

export function B2BUtilityBar() {
  return (
    <div className="hidden border-b border-[#0f172a]/8 bg-[#0f172a] text-[11px] font-medium lg:block">
      <B2BContainer className="flex items-center justify-between gap-4 py-1.5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="flex items-center gap-1.5 text-white/50">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#60a5fa] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#60a5fa]" />
            </span>
            All systems operational
          </span>
          {B2B_BRAND.utility.badges.map((b) => (
            <span key={b} className="text-white/40">
              {b}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {B2B_BRAND.utility.links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-white/50 transition-colors hover:text-white/85"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </B2BContainer>
    </div>
  );
}
