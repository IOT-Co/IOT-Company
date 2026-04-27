import Link from "next/link";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";
import { B2B_BRAND } from "@/lib/b2b-marketing/site";

export function B2BUtilityBar() {
  return (
    <div className="hidden border-b border-[#04342c]/10 bg-[#f7faf9] text-[11px] font-medium text-[#04342c]/78 lg:block">
      <B2BContainer className="flex items-center justify-between gap-4 py-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {B2B_BRAND.utility.badges.map((b) => (
            <span key={b} className="text-[#04342c]/55">
              {b}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {B2B_BRAND.utility.links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[#04342c]/72 transition-colors hover:text-[#0f6e56]">
              {l.label}
            </Link>
          ))}
          <div className="flex items-center gap-1 border-l border-[#04342c]/12 pl-4">
            {B2B_BRAND.utility.locales.map((loc) => (
              <button
                key={loc}
                type="button"
                className="rounded px-1.5 py-0.5 text-[#04342c]/45 transition-colors hover:bg-[#04342c]/5 hover:text-[#04342c]"
                aria-label={`Language ${loc} (coming soon)`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>
      </B2BContainer>
    </div>
  );
}
