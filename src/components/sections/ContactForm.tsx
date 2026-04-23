"use client";

import { Button } from "@/components/ui/Button";
import { FadeInView } from "@/components/ui/Motion";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

const MESSAGE_PREFILL: Record<string, string> = {
  quote:
    "I am interested in receiving a quote for TESTOGAUGE monitoring (software and/or instrumentation). Please follow up at your convenience.\n\nProject / scope:\n",
  "password-reset":
    "I need help with my TESTOGAUGE account password. My sign-in email is:\n\n",
  support:
    "I need support with TESTOGAUGE. Summary of the issue:\n\n",
};

export function ContactForm() {
  const searchParams = useSearchParams();
  const topic = searchParams.get("topic")?.trim().toLowerCase() ?? "";
  const topicKey = topic && MESSAGE_PREFILL[topic] !== undefined ? topic : "default";
  const messageDefault = useMemo(
    () => MESSAGE_PREFILL[topic] ?? "",
    [topic],
  );

  const [sent, setSent] = useState(false);
  const [delivered, setDelivered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    setError(null);
    setPending(true);
    try {
      const fd = new FormData(form);
      const body = {
        name: String(fd.get("name") ?? "").trim(),
        email: String(fd.get("email") ?? "").trim(),
        message: String(fd.get("message") ?? "").trim(),
        projectType: String(fd.get("projectType") ?? "").trim(),
        industry: String(fd.get("industry") ?? "").trim(),
        monitoringNeeds: String(fd.get("monitoringNeeds") ?? "").trim(),
      };
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        delivered?: boolean;
      };
      if (!res.ok) {
        setError(data.error ?? "Request failed. Try again.");
        return;
      }
      setSent(true);
      setDelivered(Boolean(data.delivered));
      form.reset();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <FadeInView>
        <div className="tg-card p-10 text-center">
          <p className="font-display text-xl font-semibold tracking-tight text-foreground">
            Thank you
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {delivered ? (
              <>
                Your message was forwarded successfully. We will follow up
                using the email you provided.
              </>
            ) : (
              <>
                Your message was received. To deliver inquiries automatically in
                production, set{" "}
                <code className="text-xs">CONTACT_WEBHOOK_URL</code> or{" "}
                <code className="text-xs">RESEND_API_KEY</code>,{" "}
                <code className="text-xs">RESEND_FROM_EMAIL</code>, and{" "}
                <code className="text-xs">CONTACT_EMAIL_TO</code> in the Next.js
                environment. In development, submissions are also logged on the
                server.
              </>
            )}
          </p>
          <button
            type="button"
            className="mt-8 text-sm font-medium text-accent underline-offset-4 hover:underline"
            onClick={() => {
              setSent(false);
              setDelivered(false);
            }}
          >
            Send another message
          </button>
        </div>
      </FadeInView>
    );
  }

  return (
    <FadeInView>
      <form
        onSubmit={handleSubmit}
        className="space-y-8 tg-card p-8 sm:p-10"
        noValidate={false}
      >
        {topic === "quote" ? (
          <p className="rounded-sm border border-accent/30 bg-accent/5 px-4 py-3 text-sm text-muted">
            <span className="font-medium text-foreground">Requesting a quote</span>
            — add sites, sensor types, and timeline in the fields below so we can
            respond with a structured estimate.
          </p>
        ) : null}
        {topic === "password-reset" ? (
          <p className="rounded-sm border border-border bg-surface-active px-4 py-3 text-sm text-muted">
            Credential resets are handled by your workspace administrator or our
            team. Include the email you use to sign in.
          </p>
        ) : null}
        {topic === "support" ? (
          <p className="rounded-sm border border-border bg-surface-active px-4 py-3 text-sm text-muted">
            <span className="font-medium text-foreground">Support request</span>
            — include steps to reproduce, project or device IDs if relevant, and
            urgency.
          </p>
        ) : null}
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="contact-name"
              className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            >
              Name <span className="text-accent">*</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
              placeholder="Full name"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="contact-email"
              className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            >
              Email <span className="text-accent">*</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label
              htmlFor="contact-project"
              className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            >
              Project type <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="contact-project"
              name="projectType"
              type="text"
              className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
              placeholder="e.g. deep excavation, bridge retrofit"
            />
          </div>
          <div>
            <label
              htmlFor="contact-industry"
              className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            >
              Industry <span className="font-normal text-muted">(optional)</span>
            </label>
            <input
              id="contact-industry"
              name="industry"
              type="text"
              className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
              placeholder="e.g. transportation, energy, commercial"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="contact-needs"
              className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            >
              Monitoring needs <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="contact-needs"
              name="monitoringNeeds"
              rows={3}
              className="mt-2 w-full resize-y rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
              placeholder="Sensors of interest, site constraints, reporting cadence…"
            />
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="contact-message"
              className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground"
            >
              Message <span className="text-accent">*</span>
            </label>
            <textarea
              key={topicKey}
              id="contact-message"
              name="message"
              rows={5}
              required
              defaultValue={messageDefault}
              className="mt-2 w-full resize-y rounded-sm border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/40"
              placeholder="Describe scope, timeline, and how we can help."
            />
          </div>
        </div>
        {error ? (
          <p className="text-sm text-red-400/90" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            <span className="text-accent">*</span> Required fields
          </p>
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? "Sending…" : "Submit inquiry"}
          </Button>
        </div>
      </form>
    </FadeInView>
  );
}
