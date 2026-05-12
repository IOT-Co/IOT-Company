import { ProjectDevicesAttention } from "@/components/dashboard/ProjectDevicesAttention";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { DynamicSensorChart } from "@/components/dashboard/DynamicSensorChart";
import { ProjectLiveSocket } from "@/components/dashboard/ProjectLiveSocket";
import { ProjectTelemetryCharts } from "@/components/dashboard/ProjectTelemetryCharts";
import { ProjectStatusBadge } from "@/components/dashboard/ProjectStatusBadge";
import { WidgetGrid, WidgetShell } from "@/components/dashboard/WidgetGrid";
import { auth } from "@/auth";
import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { slugToDeviceCategory } from "@/lib/api/fleet";
import type { ActivityItem as DemoActivity } from "@/components/dashboard/ActivityFeed";
import { DEVICE_TYPE_CONFIG } from "@/lib/iot/deviceTypeConfig";
import type { ChartKind } from "@/lib/iot/deviceTypeConfig";
import type { DeviceCategoryId } from "@/lib/iot/types";
import { projectDetailModulesIntro } from "@/lib/dashboard-program-copy";
import {
  collectChartSlotSpecs,
  inferChartKindFromMeasurementKey,
} from "@/lib/iot/resolveDevicePresentation";
import type { ApiDeviceWithPresentation } from "@/lib/types/devicePresentation";
import type { ChartSpec } from "@/components/dashboard/ProjectTelemetryCharts";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, assetsForProject, devicesForProject, MOCK_ACTIVITY } from "@/lib/iot/mockPlatformData";

type Props = { params: Promise<{ id: string }> };

type DProject = {
  id: number;
  name: string;
  location: string;
  status: string;
  description?: string;
};

type DAsset = {
  id: number;
  name: string;
  status: string;
  asset_type: string;
};

type DDevice = ApiDeviceWithPresentation & {
  serial_number: string;
  model_name: string;
  status: string;
};

function mapApiStatus(s: string): "healthy" | "warning" | "degraded" {
  if (s === "warning") return "warning";
  if (s === "degraded") return "degraded";
  return "healthy";
}

type AuditApiRow = {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, unknown>;
  user_email: string | null;
  created_at: string;
};

function mapAuditToActivity(row: AuditApiRow): DemoActivity {
  const actionLabel = row.action.replace(/_/g, " ");
  const target =
    row.entity_type && row.entity_id
      ? `${row.entity_type} #${row.entity_id}`
      : row.entity_type || "—";
  const who = row.user_email ?? "System";
  const kind: DemoActivity["kind"] =
    /threshold|alert|rule/i.test(row.action) ? "threshold" : "device";
  return {
    id: `audit-${row.id}`,
    kind,
    message: `${actionLabel} · ${target} · ${who}`,
    timeLabel: new Date(row.created_at).toLocaleString(),
  };
}

async function fetchProjectAuditActivity(
  base: string,
  token: string,
  projectId: number,
): Promise<DemoActivity[]> {
  const q = new URLSearchParams({
    project: String(projectId),
    page_size: "50",
  });
  const res = await fetch(`${base}/api/audit-logs/?${q}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as Paginated<AuditApiRow>;
  return (data.results ?? []).map(mapAuditToActivity);
}

async function fetchWithAuth<T>(url: string, token: string): Promise<T | null> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json() as Promise<T>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const session = await auth();
  const base = djangoApiBase();
  if (base && session?.accessToken && /^\d+$/.test(id)) {
    const r = await fetch(`${base}/api/projects/${id}/`, {
      headers: { Authorization: `Bearer ${session.accessToken}` },
      cache: "no-store",
    });
    if (r.ok) {
      const p = (await r.json()) as DProject;
      return { title: p.name };
    }
  }
  return { title: "Project" };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const session = await auth();
  const base = djangoApiBase();
  const token = session?.accessToken;

  if (base && token && /^\d+$/.test(id)) {
    const projectIdNum = Number(id);
    const [project, assetsData, devicesData, activityForFeed] =
      await Promise.all([
        fetchWithAuth<DProject>(`${base}/api/projects/${id}/`, token),
        fetchWithAuth<Paginated<DAsset>>(
          `${base}/api/assets/?project=${id}`,
          token,
        ),
        fetchWithAuth<Paginated<DDevice>>(
          `${base}/api/devices/?project=${id}`,
          token,
        ),
        Number.isFinite(projectIdNum)
          ? fetchProjectAuditActivity(base, token, projectIdNum)
          : Promise.resolve([] as DemoActivity[]),
      ]);

    if (project) {
      const assets = assetsData?.results ?? [];
      const devices = devicesData?.results ?? [];
      const categories = new Set<DeviceCategoryId>();
      for (const d of devices) {
        const c = slugToDeviceCategory(d.device_type_slug);
        if (c) categories.add(c);
      }
      const chartKinds = new Set<ChartKind>();
      categories.forEach((cat) => {
        DEVICE_TYPE_CONFIG[cat].dashboardCharts.forEach((k) => chartKinds.add(k));
      });
      const charts = [...chartKinds];

      const slots = collectChartSlotSpecs(devices as ApiDeviceWithPresentation[], 12);
      let chartSpecs: ChartSpec[] = [];
      if (slots.length) {
        chartSpecs = slots.map((s) => ({
          kind: inferChartKindFromMeasurementKey(s.series.measurement_key),
          deviceId: s.deviceId,
          title: s.series.title,
          seriesDescriptor: {
            measurement_key: s.series.measurement_key,
            title: s.series.title,
            y_axis_label: s.series.y_axis_label,
            color_rgb: s.series.color_rgb,
          },
        }));
      } else {
        chartSpecs = charts
          .map((kind) => {
            const dev = devices.find((d) => {
              const c = slugToDeviceCategory(d.device_type_slug);
              if (!c) return false;
              return DEVICE_TYPE_CONFIG[c].dashboardCharts.includes(kind);
            });
            return dev ? { kind, deviceId: dev.id } : null;
          })
          .filter((x): x is ChartSpec => x != null);
      }

      return (
        <div className="mx-auto max-w-6xl">
          <ProjectLiveSocket projectId={project.id} />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
                Location
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {project.name}
              </h1>
              <p className="mt-2 text-sm text-muted">{project.location}</p>
            </div>
            <ProjectStatusBadge status={mapApiStatus(project.status)} />
          </div>

          {project.description ? (
            <p className="mt-6 tg-card p-4 text-sm text-muted">
              {project.description}
            </p>
          ) : null}

          <p className="mt-4 text-xs text-muted-foreground">
            Live telemetry · Real-time alerts · Device health monitoring
          </p>

          <div className="mt-6">
            <ProjectDevicesAttention projectId={String(project.id)} />
          </div>

          <section className="mt-10">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Adaptive chart modules
            </h2>
            <p className="mt-1 max-w-3xl text-sm text-muted">
              {projectDetailModulesIntro}
              {categories.size > 0 ? (
                <>
                  {" "}
                  Categories represented:{" "}
                  {[...categories]
                    .map((c) => DEVICE_TYPE_CONFIG[c].label)
                    .join(", ")}
                  .
                </>
              ) : null}
            </p>
            <div className="mt-4">
              {charts.length ? (
                chartSpecs.length > 0 ? (
                  <ProjectTelemetryCharts specs={chartSpecs} />
                ) : (
                  <WidgetGrid>
                    {charts.map((kind) => (
                      <WidgetShell key={kind} title={kind.replace(/_/g, " ")}>
                        <DynamicSensorChart kind={kind} height={160} />
                      </WidgetShell>
                    ))}
                  </WidgetGrid>
                )
              ) : (
                <WidgetGrid>
                  <WidgetShell title="Sensors" span={2}>
                    <p className="text-sm text-muted">
                      No chart mapping for current device types, or no devices yet.
                    </p>
                  </WidgetShell>
                </WidgetGrid>
              )}
            </div>
          </section>

          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <section>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Assets
                </h2>
                <Link
                  href="/dashboard/assets"
                  className="rounded-lg border border-accent/30 bg-accent/8 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/15"
                >
                  + Add asset
                </Link>
              </div>
              <ul className="mt-4 space-y-2">
                {assets.map((a) => (
                  <li
                    key={a.id}
                    className="tg-card px-4 py-3 text-sm"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-medium text-foreground">{a.name}</span>
                      <span className="text-xs text-muted-foreground">{a.status}</span>
                    </div>
                    {a.asset_type ? (
                      <p className="mt-1 text-xs text-muted-foreground">{a.asset_type}</p>
                    ) : null}
                  </li>
                ))}
                {assets.length === 0 ? (
                  <li className="rounded-sm border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                    No assets yet.{" "}
                    <Link href="/dashboard/assets" className="font-medium text-accent hover:underline">
                      Add one →
                    </Link>
                  </li>
                ) : null}
              </ul>
            </section>
            <section>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Devices
                </h2>
                <Link
                  href="/dashboard/devices"
                  className="rounded-lg border border-accent/30 bg-accent/8 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/15"
                >
                  + Register device
                </Link>
              </div>
              <ul className="mt-4 space-y-2">
                {devices.map((d) => (
                  <li
                    key={d.id}
                    className="tg-card px-4 py-3 text-sm"
                  >
                    <Link
                      href={`/dashboard/devices/${d.id}`}
                      className="font-medium text-foreground hover:text-accent"
                    >
                      {d.serial_number}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {d.device_type_slug.replace(/_/g, " ")} · {d.status}
                    </p>
                  </li>
                ))}
                {devices.length === 0 ? (
                  <li className="rounded-sm border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                    No devices registered.{" "}
                    <Link href="/dashboard/devices" className="font-medium text-accent hover:underline">
                      Register one →
                    </Link>
                  </li>
                ) : null}
              </ul>
            </section>
          </div>

          <section className="mt-12">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Recent activity
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Company audit log entries scoped to this program (when recorded with
              project metadata).
            </p>
            <div className="mt-4 max-w-xl">
              {activityForFeed.length ? (
                <ActivityFeed items={activityForFeed} limit={4} />
              ) : (
                <p className="text-sm text-muted">
                  No recent audit activity for this program.
                </p>
              )}
            </div>
          </section>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/dashboard/alerts"
              className="text-sm font-medium text-accent hover:text-foreground"
            >
              Open alerts →
            </Link>
            <Link
              href="/dashboard/reports"
              className="text-sm font-medium text-accent hover:text-foreground"
            >
              Reports →
            </Link>
          </div>
        </div>
      );
    }
  }

  const project = getProject(id);
  if (!project) notFound();

  const assets = assetsForProject(id);
  const devices = devicesForProject(id);

  const chartKinds = new Set<ChartKind>();
  project.categoriesPresent.forEach((cat) => {
    DEVICE_TYPE_CONFIG[cat].dashboardCharts.forEach((k) => chartKinds.add(k));
  });
  const charts = [...chartKinds];

  const activityForFeed = MOCK_ACTIVITY.map((a) => ({
    id: a.id,
    kind: "device" as const,
    message: a.message,
    timeLabel: a.timeLabel,
  }));

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2563eb]">
            Location
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {project.name}
          </h1>
          <p className="mt-2 text-sm text-muted">{project.location}</p>
        </div>
        <ProjectStatusBadge status={project.health} />
      </div>

      <div className="mt-6">
        <ProjectDevicesAttention projectId={id} />
      </div>

      {project.notes ? (
        <p className="mt-6 tg-card p-4 text-sm text-muted">
          {project.notes}
        </p>
      ) : null}

      <section className="mt-10">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Adaptive chart modules
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          {projectDetailModulesIntro}
          {project.categoriesPresent.length > 0 ? (
            <>
              {" "}Device categories:{" "}
              {project.categoriesPresent
                .map((c) => DEVICE_TYPE_CONFIG[c].label)
                .join(", ")}
              .
            </>
          ) : null}
        </p>
        <div className="mt-4">
          <WidgetGrid>
            {charts.map((kind) => (
              <WidgetShell key={kind} title={kind.replace(/_/g, " ")}>
                <DynamicSensorChart kind={kind} height={160} />
              </WidgetShell>
            ))}
          </WidgetGrid>
        </div>
      </section>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Assets
            </h2>
            <Link
              href="/dashboard/assets"
              className="rounded-lg border border-accent/30 bg-accent/8 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/15"
            >
              + Add asset
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {assets.map((a) => (
              <li
                key={a.id}
                className="tg-card px-4 py-3 text-sm"
              >
                <div className="flex justify-between gap-2">
                  <span className="font-medium text-foreground">{a.name}</span>
                  <ProjectStatusBadge status={a.health} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {a.latestReadingSummary}
                </p>
              </li>
            ))}
            {assets.length === 0 ? (
              <li className="rounded-sm border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                No assets yet.{" "}
                <Link href="/dashboard/assets" className="font-medium text-accent hover:underline">
                  Add one →
                </Link>
              </li>
            ) : null}
          </ul>
        </section>
        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-foreground">
              Devices
            </h2>
            <Link
              href="/dashboard/devices"
              className="rounded-lg border border-accent/30 bg-accent/8 px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent/15"
            >
              + Register device
            </Link>
          </div>
          <ul className="mt-4 space-y-2">
            {devices.map((d) => (
              <li
                key={d.id}
                className="tg-card px-4 py-3 text-sm"
              >
                <Link
                  href="/dashboard/devices"
                  className="font-medium text-foreground hover:text-accent"
                >
                  {d.displayName}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {d.latestReading.label}: {d.latestReading.value}{" "}
                  {d.latestReading.unit} · {d.status}
                </p>
              </li>
            ))}
            {devices.length === 0 ? (
              <li className="rounded-sm border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                No devices registered.{" "}
                <Link href="/dashboard/devices" className="font-medium text-accent hover:underline">
                  Register one →
                </Link>
              </li>
            ) : null}
          </ul>
        </section>
      </div>

      <section className="mt-12">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Recent activity
        </h2>
        <div className="mt-4 max-w-xl">
          <ActivityFeed items={activityForFeed} limit={4} />
        </div>
      </section>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/dashboard/alerts"
          className="text-sm font-medium text-accent hover:text-foreground"
        >
          Open alerts →
        </Link>
        <Link
          href="/dashboard/reports"
          className="text-sm font-medium text-accent hover:text-foreground"
        >
          Reports →
        </Link>
      </div>
    </div>
  );
}
