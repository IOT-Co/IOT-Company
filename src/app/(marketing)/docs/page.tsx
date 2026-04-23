import { PageHeader } from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/Button";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Get started with TESTOGAUGE HTTP ingest, WebSockets, and the client dashboard.",
};

export default function DocsPage() {
  return (
    <>
      <PageHeader
        title="Documentation"
        description="Quick reference for developers and field integrators connecting gateways to the TESTOGAUGE API."
      />
      <div className="mx-auto max-w-3xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
        <section className="tg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-foreground">
            HTTP ingest
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Register a device in the dashboard (or via{" "}
            <code className="text-xs text-foreground">POST /api/devices/</code>
            ). Use the one-time API key as{" "}
            <code className="text-xs text-foreground">X-Device-Key</code>.
            The default URL is{" "}
            <code className="text-xs text-foreground">POST /api/iot/ingest/</code>
            ; <code className="text-xs text-foreground">POST /api/ingest/</code> is
            an alias with the same rules. You may send{" "}
            <code className="text-xs text-foreground">device_id</code> instead of{" "}
            <code className="text-xs text-foreground">device_serial</code>, omit{" "}
            <code className="text-xs text-foreground">timestamp</code> (server
            defaults to now), or put numeric readings at the top level—they are
            folded into <code className="text-xs text-foreground">measurements</code>
            when that object is empty.
          </p>
          <pre className="mt-4 overflow-x-auto rounded-sm border border-border bg-surface-active p-4 text-xs text-foreground">
            {`POST /api/iot/ingest/
POST /api/ingest/   (alias)
Headers:
  X-Device-Key: <plain_key>
  Content-Type: application/json
Body:
{
  "device_serial": "YOUR-SERIAL",
  "timestamp": "2025-03-26T12:00:00Z",
  "measurements": { "pressure_kpa": 120.4 },
  "battery": 87,
  "signal_strength": -65,
  "status": "online"
}

# Simplified example (same endpoints):
{
  "device_id": "YOUR-SERIAL",
  "temperature": 25.9,
  "humidity": 40.0
}`}
          </pre>
        </section>

        <section className="tg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-foreground">
            Polling fallback (latest reading)
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            If WebSockets are blocked, poll the newest stored row (JWT required):
          </p>
          <pre className="mt-4 overflow-x-auto rounded-sm border border-border bg-surface-active p-4 text-xs text-foreground">
            {`GET /api/devices/<id>/latest/
Authorization: Bearer <access_jwt>`}
          </pre>
        </section>

        <section className="tg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-foreground">
            WebSockets
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Subscribe to live telemetry and alerts with a JWT access token. Use{" "}
            <code className="text-xs">wss://</code> in production.
          </p>
          <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-muted">
            <li>
              <code className="text-xs text-foreground">
                /ws/project/&lt;id&gt;/?token=&lt;access_jwt&gt;
              </code>
            </li>
            <li>
              <code className="text-xs text-foreground">
                /ws/device/&lt;id&gt;/?token=&lt;access_jwt&gt;
              </code>{" "}
              — numeric device primary key.
            </li>
            <li>
              <code className="text-xs text-foreground">
                /ws/device/by-serial/&lt;serial&gt;/?token=&lt;access_jwt&gt;
              </code>{" "}
              — same stream, keyed by <code className="text-xs">serial_number</code>
              (URL-encode the serial if needed).
            </li>
            <li>
              <code className="text-xs text-foreground">
                /ws/alerts/?token=&lt;access_jwt&gt;
              </code>
            </li>
          </ul>
          <p className="mt-4 text-sm text-muted">
            Telemetry JSON includes <code className="text-xs text-foreground">type: &quot;telemetry&quot;</code>{" "}
            and a <code className="text-xs text-foreground">device_update</code> object
            shaped as{" "}
            <code className="text-xs text-foreground">
              {`{ "type": "device.update", "data": { ... } }`}
            </code>
            .
          </p>
        </section>

        <section className="tg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-foreground">
            Export and AI (JWT)
          </h2>
          <ul className="list-inside list-disc space-y-2 text-sm text-muted">
            <li>
              CSV:{" "}
              <code className="text-xs text-foreground">GET /api/readings/export/</code> or{" "}
              <code className="text-xs text-foreground">GET /api/export/csv/</code> (alias;
              optional query: <code className="text-xs">project</code>,{" "}
              <code className="text-xs">device</code>, <code className="text-xs">date_from</code>,{" "}
              <code className="text-xs">date_to</code>).
            </li>
            <li>
              PDF / async spreadsheets:{" "}
              <code className="text-xs text-foreground">POST /api/reports/</code>,{" "}
              <code className="text-xs text-foreground">POST /api/export-jobs/</code>.{" "}
              <code className="text-xs text-foreground">GET /api/export/report/</code> returns API
              discovery JSON (no file on that URL).
            </li>
            <li>
              Reading analysis:{" "}
              <code className="text-xs text-foreground">POST /api/ai/analyze/</code> with body{" "}
              <code className="text-xs text-foreground">
                {`{ "device_id": <int>, "limit": 50 }`}
              </code>{" "}
              (OpenAI key required on the server).
            </li>
          </ul>
        </section>

        <section className="tg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-foreground">
            Dashboard authentication
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The Next.js app uses NextAuth with Django JWT when{" "}
            <code className="text-xs">NEXT_PUBLIC_DJANGO_API_URL</code> is set.
            Sign in returns an access token used for API and WebSocket query
            parameters.
          </p>
        </section>

        <section className="tg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-foreground">
            Enterprise SSO
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            SAML 2.0 and OIDC single sign-on are not enabled in this demo
            repository. Production deployments typically front the app with an
            identity provider or add an Auth.js / Django Social Auth
            integration—contact your account team for a scoped design.
          </p>
        </section>

        <div className="flex flex-wrap gap-3">
          <Button href="/contact" variant="primary">
            Integration support
          </Button>
          <Button href="/dashboard" variant="outline">
            Open dashboard
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-accent hover:text-foreground"
          >
            Back to home
          </Link>
        </div>
      </div>
    </>
  );
}
