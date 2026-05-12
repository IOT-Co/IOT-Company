import { BillingOverviewClient } from "./BillingOverviewClient";
import { BillingStripeCta } from "./BillingStripeCta";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Billing",
  description: "Subscription, usage, and invoices for your EnviroWatch monitoring program.",
};

export default function DashboardBillingPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
          Account
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Billing
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Subscription status, usage against your plan limits, and invoice history.
        </p>
      </div>
      <BillingStripeCta />
      <BillingOverviewClient />
    </div>
  );
}
