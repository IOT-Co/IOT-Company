import { PRODUCTS } from "@/lib/constants";
import { DEVICE_TYPE_CONFIG } from "@/lib/iot/deviceTypeConfig";
import type { DeviceCategoryId } from "@/lib/iot/types";

const idMap: Record<string, DeviceCategoryId> = {
  piezometer: "piezometer",
  inclinometer: "inclinometer",
  tiltmeter: "tiltmeter",
  "strain-gauges": "strain_gauge",
  "crack-meter": "crack_meter",
  "data-logger": "data_logger",
};

export function ProductsUnifiedDashboard() {
  return (
    <section className="border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Unified dashboard compatibility
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted sm:text-lg">
          Every TESTOGAUGE product family is designed to register against the
          same platform core. Charts, thresholds, and alert templates resolve
          from device type—so mixed fleets appear in one command center without
          siloed vendor UIs.
        </p>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {PRODUCTS.map((product) => {
            const cat = idMap[product.id];
            if (!cat) return null;
            const cfg = DEVICE_TYPE_CONFIG[cat];
            return (
              <div
                key={product.id}
                className="rounded-2xl border border-border/80 bg-surface/90 p-6 shadow-card backdrop-blur-sm"
              >
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {product.name}
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Chart types
                    </dt>
                    <dd className="mt-1 text-muted">
                      {cfg.dashboardCharts.join(", ").replace(/_/g, " ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Typical alerts
                    </dt>
                    <dd className="mt-1 text-muted">
                      {cfg.typicalAlerts.join(" · ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                      Units
                    </dt>
                    <dd className="mt-1 text-muted">
                      {cfg.measurementUnits.join(", ")}
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
