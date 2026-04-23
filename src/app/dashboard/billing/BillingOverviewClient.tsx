"use client";

import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { StatCard } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { DASHBOARD_DEMO } from "@/lib/dashboard-demo";
import { PRICING_TIERS } from "@/lib/pricing-data";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

export type BillingPlanPayload = {
  plan: string;
  plan_display_name: string;
  message?: string | null;
  usage: {
    projects: { used: number; limit: number };
    devices: { used: number; limit: number };
    seats: { used: number; limit: number };
  } | null;
  subscription: {
    monthly_label: string;
    setup_label: string;
    next_invoice_label: string;
    renewal_note: string;
    status: string;
  } | null;
  invoices: Array<{ id: string; date: string; amount: string; status: string }>;
  open_alerts_count: number;
  source?: string;
};

function usageBarPct(used: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.min(100, (used / limit) * 100);
}

function NonOwnerBilling() {
  return (
    <>
      <p className="mt-6 rounded-sm border border-border bg-surface px-4 py-3 text-sm text-muted">
        Subscription usage and invoices are visible to{" "}
        <strong className="text-foreground">organization owners</strong> (and
        Django superusers). Ask an owner to review billing or contact sales for
        plan changes.
      </p>
      <div className="mt-12">
        <p className="font-display text-lg font-semibold text-foreground">
          Plan comparison
        </p>
        <p className="mt-1 text-sm text-muted">
          Review public tiers. Your owner can align the workspace to the right
          capacity.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className="rounded-sm border border-border bg-surface p-5"
            >
              <p className="font-display text-sm font-semibold text-foreground">
                {tier.name}
              </p>
              <p className="mt-2 text-xs text-muted">{tier.setup}</p>
              <p className="text-xs text-muted">{tier.monthly}</p>
            </div>
          ))}
        </div>
        <Button href="/pricing" variant="outline" className="mt-6">
          Open full pricing
        </Button>
      </div>
    </>
  );
}

function DemoFallbackBilling({ reason }: { reason: string }) {
  const demo = DASHBOARD_DEMO;
  return (
    <>
      <p className="mt-4 rounded-sm border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-muted">
        {reason}
      </p>
      <KpiGrid className="mt-8">
        <StatCard
          label="Monthly software"
          value={demo.subscription.monthly}
          sublabel="Sample figure"
        />
        <StatCard
          label="Next invoice"
          value={demo.subscription.nextInvoice}
          sublabel="Sample figure"
        />
        <StatCard
          label="Open alarms"
          value={String(demo.kpis.activeAlarms)}
          sublabel="From demo KPIs"
        />
        <StatCard
          label="Plan"
          value={demo.plan.name}
          sublabel={demo.plan.status}
        />
      </KpiGrid>
      <p className="mt-6 text-xs text-muted-foreground">
        Connect the Django API and sign in as an owner to see live usage, or keep
        Prisma-only mode for UI prototyping.
      </p>
    </>
  );
}

function ApiBillingBody({ data }: { data: BillingPlanPayload }) {
  const demo = DASHBOARD_DEMO;
  const usage = data.usage;
  const sub = data.subscription;

  return (
    <>
      {data.message ? (
        <div className="mt-6 rounded-sm border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Billing
          </p>
          <p className="mt-2 text-muted">{data.message}</p>
        </div>
      ) : null}

      <KpiGrid className="mt-8">
        <StatCard
          label="Monthly software"
          value={sub?.monthly_label ?? "—"}
          sublabel="From plan / Stripe metadata"
        />
        <StatCard
          label="Next invoice"
          value={sub?.next_invoice_label ?? "—"}
          sublabel="Estimated or from Stripe"
        />
        <StatCard
          label="Open alarms"
          value={String(data.open_alerts_count)}
          sublabel="Unacknowledged / unresolved"
        />
        <StatCard
          label="Plan"
          value={data.plan_display_name || data.plan}
          sublabel={sub?.status ?? "—"}
        />
      </KpiGrid>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="rounded-sm border border-accent/35 bg-gradient-to-b from-accent/10 to-surface p-6 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Current subscription
          </p>
          <p className="mt-4 font-display text-2xl font-semibold text-foreground">
            {data.plan_display_name || data.plan}
          </p>
          <p className="mt-1 text-sm text-muted">{sub?.status ?? "—"}</p>
          {sub?.renewal_note ? (
            <p className="mt-4 text-xs text-muted-foreground">{sub.renewal_note}</p>
          ) : null}
          <div className="mt-6 space-y-2 border-t border-border pt-6 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted">Monthly software</span>
              <span className="font-medium text-foreground">
                {sub?.monthly_label ?? "—"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Setup</span>
              <span className="text-foreground">{sub?.setup_label ?? "—"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted">Next invoice</span>
              <span className="text-foreground">
                {sub?.next_invoice_label ?? "—"}
              </span>
            </div>
          </div>
          <Button href="/contact" variant="primary" className="mt-8 w-full min-w-0">
            Upgrade or change plan
          </Button>
        </div>

        <div className="tg-card p-6 lg:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Usage summary
          </p>
          {usage ? (
            <ul className="mt-6 space-y-6">
              <li>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Projects</span>
                  <span className="font-medium text-foreground">
                    {usage.projects.used} of {usage.projects.limit}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-progress-track">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{
                      width: `${usageBarPct(usage.projects.used, usage.projects.limit)}%`,
                    }}
                  />
                </div>
              </li>
              <li>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Devices</span>
                  <span className="font-medium text-foreground">
                    {usage.devices.used} of {usage.devices.limit}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-progress-track">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{
                      width: `${usageBarPct(usage.devices.used, usage.devices.limit)}%`,
                    }}
                  />
                </div>
              </li>
              <li>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Seats</span>
                  <span className="font-medium text-foreground">
                    {usage.seats.used} of {usage.seats.limit}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-progress-track">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{
                      width: `${usageBarPct(usage.seats.used, usage.seats.limit)}%`,
                    }}
                  />
                </div>
              </li>
            </ul>
          ) : (
            <p className="mt-6 text-sm text-muted">No usage data.</p>
          )}
          <p className="mt-8 text-xs text-muted-foreground">
            Limits are controlled with{" "}
            <code className="text-foreground/80">BILLING_MAX_*</code> on the API.
            Need more capacity?{" "}
            <Link
              href="/contact"
              className="text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              Contact sales
            </Link>
            .
          </p>
        </div>
      </div>

      <div className="mt-12">
        <p className="font-display text-lg font-semibold text-foreground">
          Plan comparison
        </p>
        <p className="mt-1 text-sm text-muted">
          Your organization is on{" "}
          <strong className="text-foreground">
            {data.plan_display_name || data.plan}
          </strong>
          . Review tiers on the public pricing page.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-sm border p-5 ${
                tier.id === data.plan
                  ? "border-accent/40 bg-accent/[0.06]"
                  : "border-border bg-surface"
              }`}
            >
              <p className="font-display text-sm font-semibold text-foreground">
                {tier.name}
              </p>
              <p className="mt-2 text-xs text-muted">{tier.setup}</p>
              <p className="text-xs text-muted">{tier.monthly}</p>
            </div>
          ))}
        </div>
        <Button href="/pricing" variant="outline" className="mt-6">
          Open full pricing
        </Button>
      </div>

      <div className="mt-12">
        <p className="font-display text-lg font-semibold text-foreground">
          Invoice history
        </p>
        <p className="mt-1 text-sm text-muted">
          Rows sync from Stripe webhook events (
          <code className="text-foreground/80">invoice.paid</code>,{" "}
          <code className="text-foreground/80">invoice.finalized</code>) into{" "}
          <code className="text-foreground/80">Company.billing_meta</code>, or
          edit JSON in Django admin.
        </p>
        <div className="mt-6 overflow-x-auto rounded-sm border border-border">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted">
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Invoice
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Date
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Amount
                </th>
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {data.invoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-sm text-muted"
                  >
                    No invoices recorded yet. Point Stripe at{" "}
                    <code className="text-foreground/80">
                      /api/billing/stripe-webhook/
                    </code>{" "}
                    with <code className="text-foreground/80">company_id</code> in
                    subscription metadata, or add rows under{" "}
                    <code className="text-foreground/80">billing_meta.invoices</code>
                    .
                  </td>
                </tr>
              ) : (
                data.invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      {inv.id}
                    </td>
                    <td className="px-4 py-3 text-muted">{inv.date}</td>
                    <td className="px-4 py-3 text-foreground">{inv.amount}</td>
                    <td className="px-4 py-3 text-muted">{inv.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-12 rounded-sm border border-border bg-gradient-to-br from-wash-mid to-transparent p-6">
        <p className="font-display text-lg font-semibold text-foreground">
          Enterprise programs
        </p>
        <p className="mt-2 text-sm text-muted">
          Multi-site portfolios, custom integrations, and dedicated support are
          scoped under Enterprise. Our team will align commercial terms to your
          governance and procurement process.
        </p>
        <Button href="/contact" variant="primary" className="mt-6">
          Talk to sales
        </Button>
      </div>

      <p className="mt-8 text-xs text-muted-foreground">
        Prefer sample figures for screenshots? Demo reference:{" "}
        <span className="text-foreground">{demo.plan.name}</span> with{" "}
        {demo.usage.devices.used} devices (static{" "}
        <code className="text-foreground/80">DASHBOARD_DEMO</code>).
      </p>
    </>
  );
}

export function BillingOverviewClient() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const role = session?.user?.role;
  const canBillingApi =
    role === "owner" || Boolean(session?.user?.isSuperuser);

  const [data, setData] = useState<BillingPlanPayload | null>(null);
  const [err, setErr] = useState(false);
  const [loading, setLoading] = useState(false);

  const ownerFetch =
    status === "authenticated" && canBillingApi && base && token;

  useEffect(() => {
    if (!ownerFetch) {
      setData(null);
      setErr(false);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const res = await fetch(`${base}/api/billing/plan/`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) {
          setErr(true);
          setData(null);
          setLoading(false);
          return;
        }
        const json = (await res.json()) as BillingPlanPayload;
        setData(json);
        setErr(false);
        setLoading(false);
      } catch {
        if (!cancelled) { setErr(true); setData(null); setLoading(false); }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ownerFetch, base, token]);

  if (status === "loading") {
    return (
      <p className="mt-6 text-sm text-muted">Loading billing…</p>
    );
  }

  if (!canBillingApi) {
    return <NonOwnerBilling />;
  }

  if (!base || !token) {
    return (
      <DemoFallbackBilling reason="Django API URL or session token is not available. Showing static demo KPIs for layout reference." />
    );
  }

  if (loading) {
    return (
      <p className="mt-6 text-sm text-muted">Loading plan and usage from the API…</p>
    );
  }

  if (err || !data) {
    return (
      <DemoFallbackBilling reason="Could not load /api/billing/plan/. Showing static demo KPIs." />
    );
  }

  return <ApiBillingBody data={data} />;
}
