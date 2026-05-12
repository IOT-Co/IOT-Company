"use client";

import { SITE } from "@/lib/constants";
import { FOOTER } from "@/lib/testogauge-content";
import Link from "next/link";
import { useState } from "react";

const SOCIAL = [
  {
    label: "LinkedIn",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
    href: "https://www.linkedin.com/company/envirowatch",
  },
  {
    label: "X",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    href: "https://x.com/envirowatch",
  },
  {
    label: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
      </svg>
    ),
    href: "https://www.instagram.com/envirowatch",
  },
  {
    label: "YouTube",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
        <path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
      </svg>
    ),
    href: "https://www.youtube.com/@envirowatch",
  },
];

// Map footer column link labels to real routes
const LINK_HREFS: Record<string, string> = {
  // Products
  "EnviroSense Monitor": "/products",
  "TempProbe WP": "/products",
  "ConnectHub Gateway": "/products",
  "EnviroWatch Platform": "/products",
  // Solutions
  "Restaurants & Food Service": "/industries",
  "Pharmacies & Clinics": "/industries",
  "Cold Storage": "/industries",
  "Server Rooms": "/industries",
  "Warehouses": "/industries",
  "Greenhouses": "/industries",
  // Company
  "About Us": "/company",
  "Pricing": "/pricing",
  "Careers": "/careers",
  "Changelog": "/changelog",
  "Contact": "/contact",
  // Support
  "Documentation": "/docs",
  "FAQs": "/docs",
  "Getting Started": "/docs",
  "Privacy Policy": "/privacy",
  "Terms of Service": "/terms",
};

const LEGAL_HREFS: Record<string, string> = {
  "Privacy Policy": "/privacy",
  "Terms of Use": "/terms",
};

export function Footer() {
  const [email, setEmail] = useState("");
  const [subStatus, setSubStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subError, setSubError] = useState<string | null>(null);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || subStatus === "loading") return;
    setSubStatus("loading");
    setSubError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setSubError(data.error ?? "Could not subscribe. Please try again.");
        setSubStatus("error");
        return;
      }
      setSubStatus("success");
      setEmail("");
    } catch {
      setSubError("Network error. Please try again.");
      setSubStatus("error");
    }
  }

  return (
    <footer style={{ background: "#03261f" }}>
      {/* ── Main columns ─── */}
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white font-black text-base">E</div>
              <span className="font-display text-[17px] font-bold tracking-tight text-white">
                {SITE.name.toLowerCase()}
              </span>
            </div>
            <p className="mt-4 max-w-[220px] text-[13px] leading-relaxed text-white/40">
              {FOOTER.tagline}
            </p>
            <div className="mt-6 flex gap-2.5">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/12 text-white/40 transition-all hover:border-brand/50 hover:bg-brand hover:text-white"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER.columns).map(([heading, links]) => (
            <div key={heading}>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/30">{heading}</p>
              <ul className="mt-5 flex flex-col gap-2.5">
                {links.map((l) => (
                  <li key={l}>
                    <Link
                      href={LINK_HREFS[l] ?? "/contact"}
                      className="text-[13px] text-white/42 transition-all hover:pl-1 hover:text-brand"
                    >
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ── Newsletter band ─── */}
      <div className="border-y border-white/6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-6 py-7 lg:flex-row lg:items-center lg:px-8">
          <div>
            <p className="text-[15px] font-bold text-white">{FOOTER.newsletter.heading}</p>
            <p className="text-[13px] text-white/40">{FOOTER.newsletter.subtext}</p>
            {subStatus === "error" && subError && (
              <p className="mt-1 text-[12px] text-red-400">{subError}</p>
            )}
            {subStatus === "success" && (
              <p className="mt-1 text-[12px] text-green-400">You&apos;re subscribed. Thank you!</p>
            )}
          </div>
          {subStatus === "success" ? null : (
            <form
              className="flex shrink-0 overflow-hidden rounded"
              onSubmit={handleSubscribe}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                disabled={subStatus === "loading"}
                className="w-64 border border-white/12 bg-white/6 px-4 py-2.5 text-[13px] text-white placeholder-white/30 outline-none focus:border-brand disabled:opacity-60"
                style={{ borderRight: "none" }}
              />
              <button
                type="submit"
                disabled={subStatus === "loading"}
                className="bg-brand px-5 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-brand-dim disabled:opacity-60"
              >
                {subStatus === "loading" ? "…" : "Subscribe"}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ── Bottom bar ─── */}
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-5 lg:flex-row lg:items-center lg:px-8">
        <p className="text-[12px] text-white/28">{FOOTER.copyright}</p>
        <div className="flex flex-wrap gap-5">
          {FOOTER.legal.map((l) => (
            <Link
              key={l}
              href={LEGAL_HREFS[l] ?? "/contact"}
              className="text-[12px] text-white/28 transition-colors hover:text-white/60"
            >
              {l}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
