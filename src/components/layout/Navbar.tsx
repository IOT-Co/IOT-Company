"use client";

import { SITE } from "@/lib/constants";
import type { Session } from "next-auth";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const MEGA_NAV = [
  {
    label: "Products",
    sections: [
      {
        title: "Sensors & Hardware",
        links: [
          { label: "EnviroSense Monitor", href: "/products" },
          { label: "TempProbe WP", href: "/products" },
          { label: "ConnectHub Gateway", href: "/products" },
          { label: "View all hardware", href: "/products/sensors" },
        ],
      },
      {
        title: "Software & Platform",
        links: [
          { label: "EnviroWatch Platform", href: "/products" },
          { label: "Dashboard & Alerts", href: "/dashboard" },
          { label: "AI Advisor", href: "/dashboard/advisor" },
          { label: "API & Integrations", href: "/docs" },
        ],
      },
      {
        title: "By Use Case",
        links: [
          { label: "Compliance Monitoring", href: "/solutions" },
          { label: "Cold Chain", href: "/solutions" },
          { label: "Multi-Location", href: "/solutions" },
          { label: "View all solutions", href: "/solutions" },
        ],
      },
    ],
  },
  {
    label: "Industries",
    sections: [
      {
        title: "Food & Beverage",
        links: [
          { label: "Restaurants & Cafes", href: "/industries" },
          { label: "Grocery & Retail", href: "/industries" },
          { label: "Cold Storage", href: "/industries" },
        ],
      },
      {
        title: "Healthcare & Life Sciences",
        links: [
          { label: "Pharmacies & Clinics", href: "/industries" },
          { label: "Labs & Research", href: "/industries" },
          { label: "Blood Banks", href: "/industries" },
        ],
      },
      {
        title: "Commercial & Industrial",
        links: [
          { label: "Warehouses", href: "/industries" },
          { label: "Server Rooms & Data Centers", href: "/industries" },
          { label: "Greenhouses", href: "/industries" },
        ],
      },
    ],
  },
];

const MAIN_LINKS = [
  { label: "Solutions", href: "/solutions" },
  { label: "Resources", href: "/resources" },
  { label: "Pricing", href: "/pricing" },
  { label: "Company", href: "/company" },
];

type NavbarProps = { session: Session | null };

export function Navbar({ session }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const onEnter = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenDropdown(label);
  };
  const onLeave = () => {
    closeTimer.current = setTimeout(() => setOpenDropdown(null), 140);
  };

  return (
    <>
      {/* ── Top utility bar ──────────────────────────────── */}
      <div className="hidden bg-[#0f172a] lg:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-6">
            {[
              { label: "About", href: "/company" },
              { label: "Changelog", href: "/changelog" },
              { label: "Events", href: "/events" },
              { label: "Contact", href: "/contact" },
            ].map((t) => (
              <Link
                key={t.label}
                href={t.href}
                className="text-[11px] font-medium text-white/55 transition-colors hover:text-white"
              >
                {t.label}
              </Link>
            ))}
          </div>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-white/45">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#60a5fa] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#60a5fa]" />
            </span>
            All systems operational
          </span>
        </div>
      </div>

      {/* ── Main sticky header ───────────────────────────── */}
      <header
        className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
          scrolled
            ? "border-[#0f172a]/12 bg-white shadow-[0_2px_20px_rgba(15,23,42,0.08)]"
            : "border-[#0f172a]/8 bg-white"
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-4 px-6 lg:px-8">

          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[15px] font-black text-white shadow-sm"
              style={{ background: "linear-gradient(135deg, #2563eb 0%, #0f172a 100%)" }}
            >
              E
            </div>
            <div className="leading-tight">
              <span className="block font-sans text-[16px] font-bold tracking-tight text-[#0f172a]">
                {SITE.name.toLowerCase()}
              </span>
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.18em] text-[#0f172a]/38 sm:block">
                Environmental monitoring
              </span>
            </div>
          </Link>

          {/* Desktop mega-nav */}
          <nav className="hidden flex-1 items-center gap-0.5 lg:flex">
            {MEGA_NAV.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => onEnter(item.label)}
                onMouseLeave={onLeave}
              >
                <button
                  type="button"
                  className={`flex items-center gap-1 rounded-lg px-3 py-2 text-[13.5px] font-semibold transition-colors duration-150 ${
                    openDropdown === item.label
                      ? "bg-[#0f172a]/5 text-[#0f172a]"
                      : "text-[#0f172a]/70 hover:bg-[#0f172a]/5 hover:text-[#0f172a]"
                  }`}
                >
                  {item.label}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${openDropdown === item.label ? "rotate-180 text-[#2563eb]" : ""}`}
                  />
                </button>

                {openDropdown === item.label && (
                  <div
                    className="absolute left-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-[#0f172a]/10 bg-white shadow-[0_16px_48px_rgba(15,23,42,0.12)]"
                    style={{ minWidth: item.sections.length > 1 ? 600 : 220 }}
                    onMouseEnter={() => onEnter(item.label)}
                    onMouseLeave={onLeave}
                  >
                    {/* Accent top bar */}
                    <div className="h-[2px] w-full bg-gradient-to-r from-[#0f172a] via-[#2563eb] to-[#60a5fa]" />
                    <div className={`grid gap-0 p-5 ${item.sections.length > 1 ? `grid-cols-${item.sections.length}` : "grid-cols-1"}`}>
                      {item.sections.map((sec, si) => (
                        <div
                          key={sec.title}
                          className={`px-4 ${si > 0 ? "border-l border-[#0f172a]/8" : ""}`}
                        >
                          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.15em] text-[#2563eb]">
                            {sec.title}
                          </p>
                          {sec.links.map((l) => (
                            <Link
                              key={l.label}
                              href={l.href}
                              className="group flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-[#0f172a]/65 transition-all hover:bg-[#dbeafe]/70 hover:text-[#0f172a]"
                            >
                              <span className="h-1 w-1 shrink-0 rounded-full bg-[#0f172a]/15 transition-colors group-hover:bg-[#2563eb]" />
                              {l.label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {MAIN_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className={`rounded-lg px-3 py-2 text-[13.5px] font-semibold transition-colors duration-150 ${
                  pathname === l.href || pathname.startsWith(`${l.href}/`)
                    ? "bg-[#0f172a]/6 text-[#0f172a]"
                    : "text-[#0f172a]/70 hover:bg-[#0f172a]/5 hover:text-[#0f172a]"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-2">
            {session?.user ? (
              <Link
                href="/dashboard"
                className="hidden rounded-lg border border-[#0f172a]/15 px-4 py-2 text-[13px] font-semibold text-[#0f172a]/75 transition-colors hover:border-[#2563eb]/40 hover:text-[#0f172a] lg:inline-flex"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                href="/sign-in"
                className="hidden rounded-lg border border-[#0f172a]/15 px-4 py-2 text-[13px] font-semibold text-[#0f172a]/75 transition-colors hover:border-[#2563eb]/40 hover:text-[#0f172a] lg:inline-flex"
              >
                Sign in
              </Link>
            )}

            <Link
              href="/contact"
              className="hidden rounded-lg bg-[#0f172a] px-5 py-2 text-[13px] font-bold text-white shadow-sm transition-all hover:bg-[#2563eb] hover:shadow-[0_4px_16px_rgba(15,23,42,0.25)] lg:inline-flex"
            >
              Get started
            </Link>

            {/* Hamburger */}
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0f172a]/12 text-[#0f172a]/60 transition-colors hover:bg-[#0f172a]/5 lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-[#0f172a]/10 bg-white px-5 pb-8 pt-4 lg:hidden">
            <nav className="flex flex-col gap-0.5">
              {MEGA_NAV.map((item) =>
                item.sections.flatMap((s) => s.links).map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-[#0f172a]/70 hover:bg-[#dbeafe]/60 hover:text-[#0f172a]"
                  >
                    {l.label}
                  </Link>
                ))
              )}
              {MAIN_LINKS.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="block rounded-lg px-3 py-2.5 text-[15px] font-medium text-[#0f172a]/70 hover:bg-[#dbeafe]/60 hover:text-[#0f172a]"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-5 flex flex-col gap-3 border-t border-[#0f172a]/8 pt-5">
              {session?.user ? (
                <Link
                  href="/dashboard"
                  className="rounded-lg border border-[#0f172a]/15 py-3 text-center text-[15px] font-semibold text-[#0f172a]"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/sign-in"
                  className="rounded-lg border border-[#0f172a]/15 py-3 text-center text-[15px] font-semibold text-[#0f172a]"
                >
                  Sign in
                </Link>
              )}
              <Link
                href="/contact"
                className="rounded-lg bg-[#0f172a] py-3 text-center text-[15px] font-bold text-white"
              >
                Get started free
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
