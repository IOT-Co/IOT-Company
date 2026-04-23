import { Cpu, CreditCard, SlidersHorizontal, UserPlus, type LucideIcon } from "lucide-react";

export type ActivityItem = {
  id: string;
  kind: "billing" | "team" | "threshold" | "device";
  message: string;
  timeLabel: string;
};

const icons: Record<ActivityItem["kind"], LucideIcon> = {
  billing: CreditCard,
  team: UserPlus,
  threshold: SlidersHorizontal,
  device: Cpu,
};

type ActivityFeedProps = {
  items: readonly ActivityItem[];
  limit?: number;
};

export function ActivityFeed({ items, limit }: ActivityFeedProps) {
  const list = limit != null ? items.slice(0, limit) : items;

  return (
    <ul className="space-y-0 divide-y divide-border tg-card">
      {list.map((item) => {
        const Icon = icons[item.kind];
        return (
          <li key={item.id} className="flex gap-3 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border bg-surface-muted">
              <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-foreground">{item.message}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.timeLabel}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
