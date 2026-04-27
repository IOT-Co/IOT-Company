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
      <p className="mt-8 text-sm font-medium text-[#0f6e56]">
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
          className="min-h-[44px] w-full rounded-lg border border-[#04342c]/15 bg-white px-4 py-3 text-sm text-[#04342c] placeholder:text-[#04342c]/40 outline-none transition-all focus:border-[#0f6e56]/50 focus:ring-2 focus:ring-[#5dcaa5]/25 disabled:opacity-60"
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="min-h-[44px] rounded-lg bg-[#04342c] px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#0f6e56] disabled:opacity-60"
      >
        {status === "loading" ? "…" : "Subscribe"}
      </button>
    </form>
  );
}

const CATEGORIES = ["All", "News", "Technology", "Case Studies", "Magazine", "Podcast"];

const ARTICLES = [
  {
    id: "lorawan-remote-monitoring",
    category: "Technology",
    title: "LoRaWAN v1.1 — What it means for remote monitoring deployments",
    excerpt:
      "The new LoRaWAN specification brings key security and roaming enhancements that change how we design remote monitoring networks for infrastructure and mining applications.",
    date: "Apr 2025",
    readTime: "6 min",
    featured: true,
  },
  {
    id: "gistm-tailings-compliance",
    category: "Case Studies",
    title: "Tailings dam GISTM compliance with real-time piezometer networks",
    excerpt:
      "How a West African mining operation achieved Class A compliance under the Global Industry Standard on Tailings Management using a 38-point wireless piezometer network.",
    date: "Mar 2025",
    readTime: "8 min",
    featured: true,
  },
  {
    id: "ndt-tofd",
    category: "News",
    title: "TestoGauge expands NDT services to include advanced TOFD ultrasonic testing",
    excerpt:
      "Time-of-flight diffraction (TOFD) provides superior flaw sizing accuracy for critical weld inspection in pressure vessels and pipelines.",
    date: "Feb 2025",
    readTime: "3 min",
    featured: false,
  },
  {
    id: "bridge-shm-fatigue",
    category: "Technology",
    title: "Fatigue life extension through structural health monitoring",
    excerpt:
      "How continuous strain monitoring on a 25-year-old cable-stayed bridge extended its service life by 8 years and deferred a $4.2M deck replacement.",
    date: "Jan 2025",
    readTime: "7 min",
    featured: false,
  },
  {
    id: "satellite-iot",
    category: "Technology",
    title: "Satellite IoT for truly off-grid monitoring sites",
    excerpt:
      "Iridium and Inmarsat integration brings real-time sensor data from mountain pipelines, remote dams, and offshore platforms where cellular coverage ends.",
    date: "Dec 2024",
    readTime: "5 min",
    featured: false,
  },
  {
    id: "digital-twin-infrastructure",
    category: "Technology",
    title: "Digital twins for infrastructure — hype vs. reality",
    excerpt:
      "A practical look at what digital twin integration actually delivers for bridge and dam operators today, and what remains aspirational.",
    date: "Nov 2024",
    readTime: "9 min",
    featured: false,
  },
  {
    id: "podcast-ep12",
    category: "Podcast",
    title: "Ep 12 — The engineer behind the early warning system that saved a highway",
    excerpt:
      "We speak with the geotechnical engineer who designed the slope monitoring network that automatically closed a mountain highway minutes before a major failure.",
    date: "Oct 2024",
    readTime: "42 min",
    featured: false,
  },
  {
    id: "magazine-issue8",
    category: "Magazine",
    title: "TestoGauge Monitor — Issue 8",
    excerpt:
      "This issue covers port infrastructure monitoring, deep foundation testing best practices, and a profile of our NDT team in the Middle East.",
    date: "Sep 2024",
    readTime: "20 min read",
    featured: false,
  },
  {
    id: "landslide-ews-case",
    category: "Case Studies",
    title: "94% reduction in manual highway closures with automated landslide monitoring",
    excerpt:
      "A mountain highway operator replaced costly manual inspections with a GNSS and piezometer network that triggers road closure automatically.",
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
      <section className="relative overflow-hidden border-b border-[#04342c]/10 bg-[#e1f5ee]/40 pb-16 pt-28 sm:pb-20 sm:pt-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            backgroundImage:
              "linear-gradient(to bottom, #ffffff 0%, transparent 55%), radial-gradient(circle at 72% 18%, rgba(93,202,165,0.18) 0, transparent 46%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionLabel variant="onLight">Learning hub</SectionLabel>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-[#04342c] sm:text-5xl lg:text-6xl"
          >
            Technical knowledge.
            <br />
            Industry insight.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-5 max-w-xl text-lg leading-relaxed text-[#04342c]/75"
          >
            News, technology deep-dives, case studies, magazine issues, and podcast episodes from the TestoGauge
            engineering team.
          </motion.p>
        </div>
      </section>

      <div className="sticky top-16 z-40 border-b border-[#04342c]/10 bg-[#f7faf9]/95 backdrop-blur-md supports-[backdrop-filter]:bg-[#f7faf9]/88">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors duration-200 ${
                  activeCategory === cat
                    ? "border-[#0f6e56] bg-[#0f6e56] text-white"
                    : "border-[#04342c]/15 bg-white text-[#04342c]/75 hover:border-[#0f6e56]/35"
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
              <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-[#04342c]/45">Featured</p>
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
                      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#04342c]/12 bg-white shadow-sm transition-all hover:border-[#0f6e56]/35 hover:shadow-md"
                    >
                      <div
                        className="h-44 w-full"
                        style={{
                          background: "linear-gradient(135deg, #e1f5ee 0%, #c8ebe0 45%, #a8dcc8 100%)",
                        }}
                      />
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-center gap-3">
                          <span className="rounded bg-[#e1f5ee] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#0f6e56]">
                            {article.category}
                          </span>
                          <span className="text-xs text-[#04342c]/45">{article.readTime}</span>
                        </div>
                        <h3 className="mt-3 flex-1 font-display text-xl font-semibold leading-snug text-[#04342c]">
                          {article.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#04342c]/70">{article.excerpt}</p>
                        <div className="mt-4 flex items-center justify-between text-xs text-[#04342c]/50">
                          <span>{article.date}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#04342c]/40 transition-transform group-hover:translate-x-1 group-hover:text-[#0f6e56]" />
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
              <p className="mb-6 text-xs font-bold uppercase tracking-[0.2em] text-[#04342c]/45">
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
                      className="group flex h-full flex-col rounded-xl border border-[#04342c]/12 bg-[#f7faf9] p-5 transition-all hover:border-[#0f6e56]/35 hover:bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <span className="rounded bg-[#e1f5ee] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[#0f6e56]">
                          {article.category}
                        </span>
                        <span className="text-xs text-[#04342c]/45">{article.readTime}</span>
                      </div>
                      <h3 className="mt-3 flex-1 font-semibold leading-snug text-[#04342c]">{article.title}</h3>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#04342c]/50">
                        <span>{article.date}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-hover:text-[#0f6e56]" />
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {filtered.length === 0 && (
            <div className="py-20 text-center text-sm text-[#04342c]/50">No articles in this category yet.</div>
          )}
        </div>
      </section>

      <section className="border-t border-[#04342c]/10 bg-[#f1efe8] py-20">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <SectionLabel variant="onLight">Newsletter</SectionLabel>
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-4 font-display text-3xl font-bold tracking-tight text-[#04342c]"
          >
            Stay ahead of the field
          </motion.h2>
          <p className="mt-3 text-[#04342c]/70">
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
