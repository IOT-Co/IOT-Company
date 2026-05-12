"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CTASection } from "@/components/website/CTASection";
import { SectionLabel } from "@/components/website/SectionLabel";

function LearningNewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || status === "loading") return;
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not subscribe. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
      setEmail("");
    } catch {
      setError("Network error. Please try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <p className="mt-8 text-sm font-medium text-[#2563eb]">
        You&apos;re subscribed — thank you!
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
      <div className="flex-1">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          disabled={status === "loading"}
          className="min-h-[44px] w-full rounded-lg border border-[#0f172a]/15 bg-white px-4 py-3 text-sm text-[#0f172a] placeholder:text-[#0f172a]/40 outline-none transition-all focus:border-[#2563eb]/50 focus:ring-2 focus:ring-[#60a5fa]/25 disabled:opacity-60"
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="min-h-[44px] rounded-lg bg-[#0f172a] px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#2563eb] disabled:opacity-60"
      >
        {status === "loading" ? "…" : "Subscribe"}
      </button>
    </form>
  );
}

const CATEGORIES = ["All", "News", "Technology", "Case Studies", "Magazine", "Podcast"];

const ARTICLES = [
  {
    id: "food-safety-temperature-guide",
    category: "Technology",
    title: "Temperature monitoring best practices for food service businesses",
    excerpt:
      "A practical guide to setting up continuous temperature monitoring, configuring alerts, and generating HACCP-aligned logs for restaurants and food service operations.",
    date: "Apr 2025",
    readTime: "6 min",
    featured: true,
  },
  {
    id: "restaurant-fridge-failure",
    category: "Case Studies",
    title: "How a Toronto restaurant saved $3,200 in one night with automated alerts",
    excerpt:
      "A walk-in freezer compressor failed at 11:30pm. EnviroWatch caught it. The owner dispatched a technician who resolved the fault before morning service — saving the entire stock.",
    date: "Mar 2025",
    readTime: "5 min",
    featured: true,
  },
  {
    id: "lorawan-commercial",
    category: "News",
    title: "EnviroWatch expands sensor compatibility with new LoRaWAN gateway support",
    excerpt:
      "The new ConnectHub Gateway adds long-range LoRaWAN connectivity for large warehouses and multi-building commercial campuses.",
    date: "Feb 2025",
    readTime: "3 min",
    featured: false,
  },
  {
    id: "haccp-2026",
    category: "Technology",
    title: "HACCP temperature monitoring requirements for food businesses in 2026",
    excerpt:
      "What food safety regulators expect from temperature monitoring programs — and how automated continuous logging replaces manual checklists for HACCP compliance.",
    date: "Jan 2025",
    readTime: "7 min",
    featured: false,
  },
  {
    id: "wifi-vs-lorawan",
    category: "Technology",
    title: "WiFi vs. LoRaWAN: choosing the right connectivity for commercial monitoring",
    excerpt:
      "A practical comparison of connectivity options for businesses deploying temperature and humidity sensors — from single-site restaurants to multi-building warehouses.",
    date: "Dec 2024",
    readTime: "5 min",
    featured: false,
  },
  {
    id: "humidity-warehouses",
    category: "Technology",
    title: "Humidity monitoring in warehouses: what most businesses miss",
    excerpt:
      "Temperature gets all the attention, but uncontrolled humidity causes product spoilage, mold, and compliance failures. Here's what to monitor and where to place sensors.",
    date: "Nov 2024",
    readTime: "8 min",
    featured: false,
  },
  {
    id: "podcast-pharmacy",
    category: "Podcast",
    title: "Ep 12 — How one pharmacy manager automated compliance reporting",
    excerpt:
      "We speak with a pharmacy manager who replaced manual twice-daily temperature logs with automated monitoring — and sailed through the next regulatory audit.",
    date: "Oct 2024",
    readTime: "38 min",
    featured: false,
  },
  {
    id: "magazine-issue8",
    category: "Magazine",
    title: "EnviroWatch Monitor — Issue 8",
    excerpt:
      "This issue covers cold chain compliance for pharmacies, temperature alert best practices, and a case study on multi-zone warehouse monitoring.",
    date: "Sep 2024",
    readTime: "20 min read",
    featured: false,
  },
  {
    id: "warehouse-case",
    category: "Case Studies",
    title: "Multi-zone warehouse monitoring: $12,000 product loss avoided by early detection",
    excerpt:
      "A 3PL warehouse serving food and pharmaceutical clients installed zone-based monitoring to satisfy a client audit. Within weeks, an early temperature alert prevented a major product loss.",
    date: "Aug 2024",
    readTime: "6 min",
    featured: false,
  },
];

export default function LearningPage() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = activeCategory === "All" ? ARTICLES : ARTICLES.filter((a) => a.category === activeCategory);

  const featured = filtered.filter((a) => a.featured);
  const rest = filtered.filter((a) => !a.featured);

  return (
    <>
      <section className="relative overflow-hidden border-b border-[#0f172a]/10 bg-[#dbeafe]/40 pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #ffffff 0%, transparent 55%), radial-gradient(circle at 72% 18%, rgba(96,165,250,0.18) 0, transparent 46%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionLabel variant="onLight">Learning hub</SectionLabel>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#0f172a] sm:text-5xl lg:text-6xl"
          >
            Technical knowledge.
            <br />
            Industry insight.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-5 max-w-xl text-lg leading-relaxed text-[#0f172a]/75"
          >
            News, technology deep-dives, case studies, and updates from the EnviroWatch
            team.
          </motion.p>
        </div>
      </section>

      <div className="sticky top-16 z-40 border-b border-[#0f172a]/10 bg-[#f8fafc]/95 backdrop-blur-md supports-[backdrop-filter]:bg-[#f8fafc]/88">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors duration-200 ${
                  activeCategory === cat
                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                    : "border-[#0f172a]/15 bg-white text-[#0f172a]/75 hover:border-[#2563eb]/35"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {featured.length > 0 && (
            <div className="mb-14">
              <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a]/45">Featured</p>
              <div className="grid gap-4 md:grid-cols-2">
                {featured.map((article, i) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                  >
                    <Link
                      href="/learning"
                      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#0f172a]/12 bg-white shadow-sm transition-all hover:border-[#2563eb]/35 hover:shadow-md"
                    >
                      <div
                        className="h-44 w-full"
                        style={{
                          background: "linear-gradient(135deg, #dbeafe 0%, #c8ebe0 45%, #a8dcc8 100%)",
                        }}
                      />
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center gap-3">
                          <span className="rounded bg-[#dbeafe] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#2563eb]">
                            {article.category}
                          </span>
                          <span className="text-xs text-[#0f172a]/45">{article.readTime}</span>
                        </div>
                        <h3 className="mt-3 flex-1 font-display text-xl font-semibold leading-snug text-[#0f172a]">
                          {article.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#0f172a]/70">{article.excerpt}</p>
                        <div className="mt-4 flex items-center justify-between text-xs text-[#0f172a]/50">
                          <span>{article.date}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#0f172a]/40 transition-transform group-hover:translate-x-1 group-hover:text-[#2563eb]" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {rest.length > 0 && (
            <>
              <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-[#0f172a]/45">
                {activeCategory === "All" ? "All articles" : activeCategory}
              </p>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((article, i) => (
                  <motion.div
                    key={article.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: i * 0.07 }}
                  >
                    <Link
                      href="/learning"
                      className="group flex h-full flex-col rounded-xl border border-[#0f172a]/12 bg-[#f8fafc] p-5 transition-all hover:border-[#2563eb]/35 hover:bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded bg-[#dbeafe] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#2563eb]">
                          {article.category}
                        </span>
                        <span className="text-xs text-[#0f172a]/45">{article.readTime}</span>
                      </div>
                      <h3 className="mt-3 flex-1 font-semibold leading-snug text-[#0f172a]">{article.title}</h3>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#0f172a]/50">
                        <span>{article.date}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-hover:text-[#2563eb]" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {filtered.length === 0 && (
            <div className="py-20 text-center text-sm text-[#0f172a]/50">No articles in this category yet.</div>
          )}
        </div>
      </section>

      <section className="border-t border-[#0f172a]/10 bg-[#f1f5f9] py-20">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <SectionLabel variant="onLight">Newsletter</SectionLabel>
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0f172a]"
          >
            Stay ahead of the field
          </motion.h2>
          <p className="mt-3 text-[#0f172a]/70">
            Monthly technical dispatches from our engineering team — no marketing, just substance.
          </p>
          <LearningNewsletterForm />
        </div>
      </section>

      <CTASection
        heading="Have a technical question?"
        subheading="Our engineering team is available to discuss monitoring requirements, product selection, and project scoping."
        primaryLabel="Contact Engineers"
        secondaryLabel="Explore Products"
        secondaryHref="/products"
      />
    </>
  );
}
