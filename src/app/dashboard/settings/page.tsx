import { Button } from "@/components/ui/Button";
import { auth } from "@/auth";
import { ChangePasswordForm } from "@/components/dashboard/ChangePasswordForm";
import { DemoWorkspaceBadge } from "@/components/dashboard/DemoWorkspaceBadge";
import { ReportPreferencesForm } from "@/components/dashboard/ReportPreferencesForm";
import { DashboardPreferences } from "./DashboardPreferences";
import { WebhooksClient } from "./WebhooksClient";
import { NotificationChannelsClient } from "./NotificationChannelsClient";
import { RetentionPolicyClient } from "./RetentionPolicyClient";
import { DASHBOARD_DEMO } from "@/lib/dashboard-demo";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Settings",
  description: "Account preferences and workspace information.",
};

export default async function DashboardSettingsPage() {
  const session = await auth();
  const email = session?.user?.email ?? "—";
  const name = session?.user?.name?.trim() || null;
  const userId = session?.user?.id ?? "—";
  const company = session?.user?.company?.trim() || null;
  const role = session?.user?.role?.trim() || null;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Settings
      </h1>
      <p className="mt-2 text-sm text-muted">
        Account details from your session. Password changes use your
        registration flow; there is no hosted email reset for credentials
        auth in this demo.
      </p>

      <div className="mt-10 space-y-8">
        <section className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Profile
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-muted">Name</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {name ?? "Not set"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Email</dt>
              <dd className="mt-0.5 font-medium text-foreground">{email}</dd>
            </div>
            <div>
              <dt className="text-muted">Company</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {company ?? "Not set"}
              </dd>
              <DemoWorkspaceBadge />
            </div>
            <div>
              <dt className="text-muted">Role</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {role ?? "Not set"}
              </dd>
            </div>
            <div>
              <dt className="text-muted">User ID</dt>
              <dd className="mt-0.5 font-mono text-xs text-muted-foreground">
                {userId}
              </dd>
            </div>
          </dl>
        </section>

        <DashboardPreferences />

        <section className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Report preferences
          </p>
          <p className="mt-2 text-sm text-muted">
            Defaults for scheduled reports and export context.
          </p>
          <ReportPreferencesForm />
        </section>

        <section className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Workspace
          </p>
          <p className="mt-3 text-sm text-foreground">
            {company ?? DASHBOARD_DEMO.organization}
          </p>
          <p className="mt-2 text-sm text-muted">
            Plan:{" "}
            <span className="text-foreground">{DASHBOARD_DEMO.plan.name}</span>
            . Manage seats and billing from the billing area.
          </p>
          <Button
            href="/dashboard/billing"
            variant="outline"
            className="mt-5"
          >
            Open billing
          </Button>
        </section>

        <section className="tg-card p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Security
          </p>
          <p className="mt-3 text-sm text-muted">
            With Django JWT you can change your password below. For access
            issues,{" "}
            <Link
              href="/dashboard/support"
              className="font-medium text-accent hover:text-foreground"
            >
              support
            </Link>{" "}
            or{" "}
            <Link
              href="/contact"
              className="font-medium text-accent hover:text-foreground"
            >
              contact
            </Link>
            .
          </p>
          <ChangePasswordForm />
        </section>

        <section className="rounded-sm border border-border bg-gradient-to-br from-wash-mid to-transparent p-6">
          <p className="font-display text-base font-semibold text-foreground">
            Sign out
          </p>
          <p className="mt-2 text-sm text-muted">
            End your session on this device. You can sign in again anytime.
          </p>
          <p className="mt-4 text-sm text-muted">
            Use the <strong className="text-foreground">Sign out</strong>{" "}
            control in the sidebar, or{" "}
            <Link
              href="/"
              className="font-medium text-accent hover:text-foreground"
            >
              return to the marketing site
            </Link>
            .
          </p>
        </section>
      </div>

      <section id="outgoing-webhooks" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-xl font-semibold text-foreground">Outgoing webhooks</h2>
        <p className="mt-1 text-sm text-muted">
          Receive real-time HTTP POST notifications when platform events occur (e.g. critical alerts).
        </p>
        <WebhooksClient />
      </section>

      <section id="notification-channels" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-xl font-semibold text-foreground">Notification channels</h2>
        <p className="mt-1 text-sm text-muted">
          Route alerts to Slack, Microsoft Teams, email, or SMS with per-channel severity filtering.
        </p>
        <NotificationChannelsClient />
      </section>

      {role === "owner" ? (
        <section id="data-retention" className="mt-12 scroll-mt-24">
          <h2 className="font-display text-xl font-semibold text-foreground">Data retention</h2>
          <p className="mt-1 text-sm text-muted">
            Automatically delete telemetry readings older than your configured limit. Runs daily.
            Device-type-specific policies take precedence over company-wide defaults.
          </p>
          <RetentionPolicyClient />
        </section>
      ) : null}
    </div>
  );
}
