export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-[1600px] animate-pulse space-y-6 px-4 py-8 sm:px-6 lg:px-10">
      <div className="space-y-2">
        <div className="h-9 w-56 max-w-full rounded-sm bg-surface-muted" />
        <div className="h-4 w-[min(28rem,100%)] rounded-sm bg-surface-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 rounded-sm border border-border/50 bg-surface-muted"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-64 rounded-sm border border-border/50 bg-surface-muted" />
        <div className="h-64 rounded-sm border border-border/50 bg-surface-muted" />
      </div>
    </div>
  );
}
