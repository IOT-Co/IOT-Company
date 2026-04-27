"use client";

import { B2B_BRAND } from "@/lib/b2b-marketing/site";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function LogoIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <circle cx="20" cy="20" r="14" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="20" cy="20" r="2.75" fill="currentColor" />
      <path d="M9 31L31 9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function IconSearch({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l5 5" strokeLinecap="round" />
    </svg>
  );
}

function IconMenu({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M5 7h14M5 12h14M5 17h14" strokeLinecap="round" />
    </svg>
  );
}

function IconClose({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}

export function B2BHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkCls = (href: string) => {
    const active =
      href === "/products/sensors"
        ? pathname.startsWith("/products")
        : pathname === href || pathname.startsWith(`${href}/`);
    return `rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-200 ${
      active ? "bg-[#0f6e56]/15 text-[#0f6e56]" : "text-[#04342c]/75 hover:bg-[#e1f5ee]/80 hover:text-[#04342c]"
    }`;
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b border-[#04342c]/10 bg-white/95 backdrop-blur-md transition-shadow duration-200 ${
        scrolled ? "shadow-[0_8px_30px_rgba(4,52,44,0.08)]" : "shadow-none"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-[#04342c]">
          <LogoIcon className="h-9 w-9 shrink-0 text-[#0f6e56]" />
          <div className="leading-tight">
            <span className="block font-[family-name:var(--font-b2b-display)] text-base font-semibold tracking-tight">
              {B2B_BRAND.name}
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-[#04342c]/45 sm:block">
              Industrial monitoring
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {B2B_BRAND.nav.map((item) => (
            <Link key={item.href} href={item.href} className={linkCls(item.href)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 border-r border-[#04342c]/10 pr-3 sm:flex lg:pr-4" aria-label="Account">
            <Link
              href="/sign-in"
              className={`rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#04342c]/75 transition-colors hover:bg-[#e1f5ee]/80 hover:text-[#04342c] ${
                pathname.startsWith("/sign-in") ? "text-[#0f6e56]" : ""
              }`}
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className={`rounded-lg px-2.5 py-2 text-[13px] font-semibold text-[#0f6e56] transition-colors hover:text-[#04342c] ${
                pathname.startsWith("/sign-up") ? "underline decoration-[#0f6e56]/40" : ""
              }`}
            >
              Sign up
            </Link>
          </div>
          <Link
            href="/contact?topic=search"
            className="hidden h-10 w-10 items-center justify-center rounded-lg border border-[#04342c]/10 text-[#04342c]/60 transition hover:border-[#0f6e56]/35 hover:text-[#0f6e56] sm:flex"
            aria-label="Search and contact"
          >
            <IconSearch className="h-5 w-5" />
          </Link>
          <Link
            href={B2B_BRAND.ctaQuote.href}
            className="hidden rounded-lg bg-[#04342c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0f6e56] sm:inline-flex"
          >
            {B2B_BRAND.ctaQuote.label}
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#04342c]/10 text-[#04342c] lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-[#04342c]/10 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile primary">
            {B2B_BRAND.nav.map((item) => (
              <Link key={item.href} href={item.href} className={`${linkCls(item.href)} block`}>
                {item.label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-2 border-t border-[#04342c]/10 pt-4">
              <Link href="/sign-in" className={`${linkCls("/sign-in")} block`}>
                Sign in
              </Link>
              <Link href="/sign-up" className={`${linkCls("/sign-up")} block font-semibold text-[#0f6e56]`}>
                Sign up
              </Link>
            </div>
            <Link
              href={B2B_BRAND.ctaQuote.href}
              className="mt-3 inline-flex justify-center rounded-lg bg-[#04342c] px-4 py-3 text-sm font-semibold text-white"
            >
              {B2B_BRAND.ctaQuote.label}
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
