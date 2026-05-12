import { Cpu, CreditCard, SlidersHorizontal, UserPlus, type LucideIcon } from "lucide-react";

export type ActivityItem = {
  id: string;
  kind: "billing" | "team" | "threshold" | "device";
  message: string;
  timeLabel: string;
};

const META: Record<ActivityItem["kind"], { icon: LucideIcon; bg: string; color: string }> = {
  billing:   { icon: CreditCard,        bg: "bg-accent/10",   color: "text-accent" },
  team:      { icon: UserPlus,          bg: "bg-success/10",  color: "text-success" },
  threshold: { icon: SlidersHorizontal, bg: "bg-warning/10",  color: "text-warning" },
  device:    { icon: Cpu,               bg: "bg-brand-muted", color: "text-brand" },
};

type ActivityFeedProps = {
  items: readonly ActivityItem[];
  limit?: number;
};

export function ActivityFeed({ items, limit }: ActivityFeedProps) {
  const list = limit != null ? items.slice(0, limit) : items;

  if (list.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface px-4 py-8 text-center shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <p className="text-sm font-medium text-foreground">No recent activity</p>
        <p className="mt-1 text-xs text-muted-foreground">Events will appear here as your team uses the platform.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border/50 overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
      {list.map((item) => {
        const { icon: Icon, bg, color } = META[item.kind];
        return (
          <li key={item.id} className="flex items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-muted/30">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${bg}`}>
              <Icon className={`h-4 w-4 ${color}`} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-medium text-foreground leading-snug">{item.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.timeLabel}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
