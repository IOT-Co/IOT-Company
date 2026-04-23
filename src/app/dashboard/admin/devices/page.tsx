import { AdminDevicesClient } from "./AdminDevicesClient";

export default function AdminDevicesPage() {
  return (
    <div className="px-4 py-8 md:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Internal</p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-foreground">Device provisioning</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">Cross-tenant registry and credentials.</p>
      </div>
      <AdminDevicesClient />
    </div>
  );
}
