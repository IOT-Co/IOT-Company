import { OverviewClient } from "./OverviewClient";
import { OverviewProgramProvider } from "./OverviewProgramContext";

export default function DashboardOverviewPage() {
  return (
    <div className="mx-auto max-w-[1600px]">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground">
        Monitoring overview
      </h1>
      <p className="mt-2 max-w-3xl text-sm text-muted">
        Unified command center for every TESTOGAUGE device class. Layout is
        modular—widgets and charts resolve from device-type configuration.
      </p>
      <OverviewProgramProvider>
        <div className="mt-10">
          <OverviewClient />
        </div>
      </OverviewProgramProvider>
    </div>
  );
}
