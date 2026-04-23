import { BillingOverviewClient } from "./BillingOverviewClient";
import { BillingStripeCta } from "./BillingStripeCta";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Billing",
  description: "Subscription, usage, and invoices for your TESTOGAUGE monitoring program.",
};

export default function DashboardBillingPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Billing
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Subscription status, usage against your plan limits, and invoice history.
        Owners see live counts from the API; Stripe webhooks enrich invoices and
        subscription metadata.
      </p>
      <BillingStripeCta />
      <BillingOverviewClient />
    </div>
  );
}
