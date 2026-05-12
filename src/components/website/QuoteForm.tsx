"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, CheckCircle } from "lucide-react";

const COUNTRIES = [
  "Canada", "United States", "United Kingdom", "Australia", "Germany", "France",
  "UAE", "Saudi Arabia", "Qatar", "South Africa", "Nigeria", "Brazil", "India",
  "Singapore", "Japan", "Other",
];

const INDUSTRIES_LIST = [
  "Energy & Renewable", "Oil & Gas", "Ports, Marine & Offshore", "Rail & Transportation",
  "Dams & Infrastructure", "Mining & Manufacturing", "Environment & Geohazards", "Other",
];

const PROJECT_TYPES = [
  "Short-term monitoring (construction)", "Real-time continuous monitoring",
  "Long-term infrastructure monitoring", "Early warning system",
  "Instrumentation supply", "NDT / Inspection", "Engineering consultation", "Other",
];

export function QuoteForm({ dark = false }: { dark?: boolean }) {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "", company: "", email: "", phone: "", country: "",
    industry: "", projectType: "", monitored: "", message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setLoading(true);
    try {
      const parts = [form.message];
      if (form.company) parts.push(`Company: ${form.company}`);
      if (form.phone) parts.push(`Phone: ${form.phone}`);
      if (form.country) parts.push(`Country: ${form.country}`);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.fullName,
          email: form.email,
          message: parts.filter(Boolean).join("\n"),
          projectType: form.projectType || undefined,
          industry: form.industry || undefined,
          monitoringNeeds: form.monitored || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setSubmitError((data as { error?: string }).error ?? "Something went wrong. Please try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setSubmitError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all duration-200 focus:ring-2 ${
    dark
      ? "border-white/15 bg-white/5 text-white placeholder-white/25 focus:border-brand/60 focus:ring-brand/20"
      : "border-border bg-background text-foreground placeholder-muted focus:border-accent/60 focus:ring-accent/15"
  }`;

  const labelClass = `mb-1.5 block text-xs font-medium ${dark ? "text-white/60" : "text-muted"}`;

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`flex flex-col items-center justify-center rounded-2xl border p-16 text-center ${
          dark ? "border-white/10 bg-white/[0.03]" : "border-border bg-surface"
        }`}
      >
        <CheckCircle className="h-12 w-12 text-brand mb-4" />
        <h3 className={`font-display text-2xl font-bold ${dark ? "text-white" : "text-foreground"}`}>
          Request received
        </h3>
        <p className={`mt-3 text-sm ${dark ? "text-white/50" : "text-muted"}`}>
          An EnviroWatch specialist will be in touch within 1 business day to discuss your monitoring requirements.
        </p>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border p-6 sm:p-8 ${
        dark ? "border-white/10 bg-white/[0.03]" : "border-border bg-surface"
      }`}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Full name */}
        <div className="sm:col-span-2 md:col-span-1">
          <label htmlFor="fullName" className={labelClass}>Full name *</label>
          <input
            id="fullName" name="fullName" type="text" required
            value={form.fullName} onChange={handleChange}
            placeholder="Jane Smith" className={inputClass}
          />
        </div>
        {/* Company */}
        <div className="sm:col-span-2 md:col-span-1">
          <label htmlFor="company" className={labelClass}>Company</label>
          <input
            id="company" name="company" type="text"
            value={form.company} onChange={handleChange}
            placeholder="Company name" className={inputClass}
          />
        </div>
        {/* Email */}
        <div>
          <label htmlFor="email" className={labelClass}>Email *</label>
          <input
            id="email" name="email" type="email" required
            value={form.email} onChange={handleChange}
            placeholder="jane@company.com" className={inputClass}
          />
        </div>
        {/* Phone */}
        <div>
          <label htmlFor="phone" className={labelClass}>Phone</label>
          <input
            id="phone" name="phone" type="tel"
            value={form.phone} onChange={handleChange}
            placeholder="+1 (555) 000-0000" className={inputClass}
          />
        </div>
        {/* Country */}
        <div>
          <label htmlFor="country" className={labelClass}>Country</label>
          <select
            id="country" name="country"
            value={form.country} onChange={handleChange}
            className={inputClass}
          >
            <option value="">Select country</option>
            {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {/* Industry */}
        <div>
          <label htmlFor="industry" className={labelClass}>Industry</label>
          <select
            id="industry" name="industry"
            value={form.industry} onChange={handleChange}
            className={inputClass}
          >
            <option value="">Select industry</option>
            {INDUSTRIES_LIST.map((i) => <option key={i}>{i}</option>)}
          </select>
        </div>
        {/* Project type */}
        <div className="sm:col-span-2">
          <label htmlFor="projectType" className={labelClass}>Project type</label>
          <select
            id="projectType" name="projectType"
            value={form.projectType} onChange={handleChange}
            className={inputClass}
          >
            <option value="">Select project type</option>
            {PROJECT_TYPES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        {/* What do you need monitored */}
        <div className="sm:col-span-2">
          <label htmlFor="monitored" className={labelClass}>What do you need monitored?</label>
          <input
            id="monitored" name="monitored" type="text"
            value={form.monitored} onChange={handleChange}
            placeholder="e.g. Walk-in fridge and freezer, pharmacy medication storage, server room..."
            className={inputClass}
          />
        </div>
        {/* Message */}
        <div className="sm:col-span-2">
          <label htmlFor="message" className={labelClass}>Message</label>
          <textarea
            id="message" name="message" rows={4}
            value={form.message} onChange={handleChange}
            placeholder="Describe your project, timeline, and any specific requirements..."
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={loading}
          className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-black transition-all duration-200 hover:bg-brand-dim disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Sending…
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Request a Quote
            </>
          )}
        </button>
        <p className={`mt-3 text-center text-xs ${dark ? "text-white/30" : "text-muted-foreground"}`}>
          We respond within 1 business day.
        </p>
        {submitError ? (
          <p className={`mt-3 text-center text-sm ${dark ? "text-red-400" : "text-red-600"}`}>
            {submitError}
          </p>
        ) : null}
      </div>
    </form>
  );
}
