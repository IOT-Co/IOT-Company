"use client";

import { SITE } from "@/lib/constants";
import type { Session } from "next-auth";
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const MEGA_NAV = [
  {
    label: "Products & Solutions",
    sections: [
      {
        title: "Testing Kits",
        links: [
          { label: "At-Home Testosterone Test", href: "/products" },
          { label: "Comprehensive Hormone Panel", href: "/products" },
          { label: "Executive Health Screen", href: "/products" },
        ],
      },
      {
        title: "Supplements",
        links: [
          { label: "Testosterone Support Formula", href: "/products" },
          { label: "Performance Stack", href: "/products" },
          { label: "Recovery Blend", href: "/products" },
        ],
      },
      {
        title: "Digital Solutions",
        links: [
          { label: "Testogauge App", href: "/technology" },
          { label: "Health Dashboard", href: "/technology" },
          { label: "Clinician Portal", href: "/technology" },
        ],
      },
    ],
  },
  {
    label: "Digital Health",
    sections: [
      {
        title: "Platform",
        links: [
          { label: "Health Analytics", href: "/technology" },
          { label: "Trend Monitoring", href: "/technology" },
          { label: "AI Insights", href: "/technology" },
        ],
      },
    ],
  },
];

const MAIN_LINKS = [
  { label: "Science", href: "/technology" },
  { label: "Sustainability", href: "/about" },
  { label: "Investors", href: "/about#investors" },
  { label: "Careers", href: "/careers" },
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
      <div className="hidden bg-[#001428] lg:block">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-6 lg:px-8">
          <div className="flex items-center gap-6">
            {["About Us", "Investors", "Careers", "Contact"].map((t) => (
              <Link
                key={t}
                href={t === "About Us" ? "/about" : t === "Contact" ? "/contact" : t === "Careers" ? "/careers" : "/about#investors"}
                className="text-[11px] font-medium text-white/55 transition-colors hover:text-white"
              >
                {t}
              </Link>
            ))}
          </div>
          <select className="border border-white/15 bg-transparent text-[11px] text-white/50 rounded px-2 py-0.5 font-medium cursor-pointer">
            <option>English (Global)</option>
            <option>Español</option>
            <option>Français</option>
          </select>
        </div>
      </div>

      {/* ── Main sticky header ───────────────────────────── */}
      <header
        className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
          scrolled
            ? "border-gray-200 bg-white shadow-[0_2px_16px_rgba(0,45,94,0.08)]"
            : "border-gray-100 bg-white"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-6 px-6 lg:px-8">

          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white font-black text-lg">
              T
            </div>
            <span className="font-display text-[18px] font-bold tracking-tight text-[#002D5E]">
              {SITE.name.toLowerCase()}
            </span>
          </Link>

          {/* Desktop mega-nav */}
          <nav className="hidden flex-1 items-center gap-1 lg:flex">
            {MEGA_NAV.map((item) => (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => onEnter(item.label)}
                onMouseLeave={onLeave}
              >
                <button className="flex items-center gap-1 rounded px-3 py-2 text-[14px] font-semibold text-gray-700 transition-colors hover:text-brand">
                  {item.label}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${openDropdown === item.label ? "rotate-180 text-brand" : ""}`}
                  />
                </button>

                {openDropdown === item.label && (
                  <div
                    className="absolute left-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-[0_16px_48px_rgba(0,45,94,0.14)]"
                    style={{ minWidth: item.sections.length > 1 ? 560 : 220 }}
                    onMouseEnter={() => onEnter(item.label)}
                    onMouseLeave={onLeave}
                  >
                    <div className={`grid p-5 gap-0 ${item.sections.length > 1 ? `grid-cols-${item.sections.length}` : "grid-cols-1"}`}>
                      {item.sections.map((sec, si) => (
                        <div
                          key={sec.title}
                          className={`px-4 ${si > 0 ? "border-l border-gray-100" : ""}`}
                        >
                          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.12em] text-brand">
                            {sec.title}
                          </p>
                          {sec.links.map((l) => (
                            <Link
                              key={l.label}
                              href={l.href}
                              className="block py-1.5 text-[13px] text-gray-500 transition-all hover:pl-1.5 hover:text-gray-900"
                            >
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
                className="rounded px-3 py-2 text-[14px] font-semibold text-gray-700 transition-colors hover:text-brand"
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
                className="hidden rounded border border-gray-200 px-4 py-2 text-[13px] font-semibold text-gray-700 transition-colors hover:border-brand hover:text-brand lg:inline-flex"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                href="/sign-in"
                className="hidden rounded border border-gray-200 px-4 py-2 text-[13px] font-semibold text-gray-700 transition-colors hover:border-brand hover:text-brand lg:inline-flex"
              >
                Sign in
              </Link>
            )}

            <Link
              href="/contact"
              className="hidden rounded bg-brand px-5 py-2 text-[13px] font-bold text-white transition-all hover:bg-brand-dim hover:shadow-[0_4px_16px_rgba(232,81,26,0.3)] lg:inline-flex"
            >
              Contact Us
            </Link>

            {/* Hamburger */}
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded border border-gray-200 text-gray-600 lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-gray-100 bg-white px-6 pb-8 pt-4 lg:hidden">
            <nav className="flex flex-col gap-1">
              {MEGA_NAV.map((item) =>
                item.sections.flatMap((s) => s.links).map((l) => (
                  <Link
                    key={l.label}
                    href={l.href}
                    className="block rounded py-2.5 text-[15px] font-medium text-gray-600 hover:text-brand"
                  >
                    {l.label}
                  </Link>
                ))
              )}
              {MAIN_LINKS.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="block rounded py-2.5 text-[15px] font-medium text-gray-600 hover:text-brand"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-5">
              {session?.user ? (
                <Link href="/dashboard" className="rounded border border-gray-200 py-3 text-center text-[15px] font-semibold text-gray-700">
                  Dashboard
                </Link>
              ) : (
                <Link href="/sign-in" className="rounded border border-gray-200 py-3 text-center text-[15px] font-semibold text-gray-700">
                  Sign in
                </Link>
              )}
              <Link href="/contact" className="rounded bg-brand py-3 text-center text-[15px] font-bold text-white">
                Contact Us
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
