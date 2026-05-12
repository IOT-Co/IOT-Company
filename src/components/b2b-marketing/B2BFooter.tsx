import Link from "next/link";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";
import { B2B_BRAND, B2B_FOOTER } from "@/lib/b2b-marketing/site";

function IconLinkedIn({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M5.77 3.3a2.27 2.27 0 110 4.54 2.27 2.27 0 010-4.54zM3.05 21.3h5.44V8.6H3.05v12.7zM15.6 8.35c-2.9 0-4.2 1.6-4.9 2.7V8.6H5.25v12.7h5.45v-7c0-1.45.28-2.85 2-2.85 1.7 0 1.95 1.6 1.95 2.9v7h5.45v-7.9c0-3.95-2.1-5.8-4.9-5.8z" />
    </svg>
  );
}

function IconYouTube({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75v.5a29 29 0 00.46 5.33A2.78 2.78 0 003.4 19.5c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.25v-.5a29 29 0 00-.46-5.33zM9.75 15.02V8.48l5.75 3.27-5.75 3.27z" />
    </svg>
  );
}

export function B2BFooter() {
  return (
    <footer className="mt-auto border-t border-[#0f172a]/10 bg-white text-[#0f172a]">
      <B2BContainer className="py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <p className="font-[family-name:var(--font-b2b-display)] text-lg font-semibold tracking-tight text-[#0f172a]">
              {B2B_BRAND.name}
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#0f172a]/60">
              {B2B_BRAND.tagline}
            </p>
            <div className="mt-5 flex gap-3">
              {B2B_FOOTER.social.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#0f172a]/12 text-[#0f172a]/60 transition-colors hover:border-[#2563eb]/35 hover:text-[#2563eb]"
                  aria-label={s.label}
                >
                  {s.label === "LinkedIn" ? <IconLinkedIn className="h-5 w-5" /> : <IconYouTube className="h-5 w-5" />}
                </a>
              ))}
            </div>
          </div>
          {B2B_FOOTER.columns.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#0f172a]/45">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[#0f172a]/65 transition-colors hover:text-[#2563eb]">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-[#0f172a]/10 pt-6 text-xs text-[#0f172a]/45">
          {B2B_FOOTER.legal}{" "}
          <Link href="/terms" className="text-[#0f172a]/60 transition-colors hover:text-[#2563eb]">
            Terms
          </Link>
        </div>
      </B2BContainer>
    </footer>
  );
}
