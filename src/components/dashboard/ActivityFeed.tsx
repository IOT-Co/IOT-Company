import { Cpu, CreditCard, SlidersHorizontal, UserPlus, type LucideIcon } from "lucide-react";

export type ActivityItem = {
  id: string;
  kind: "billing" | "team" | "threshold" | "device";
  message: string;
  timeLabel: string;
};

const META: Record<ActivityItem["kind"], { icon: LucideIcon; bg: string; color: string }> = {
  billing:   { icon: CreditCard,        bg: "bg-violet-50",  color: "text-violet-600" },
  team:      { icon: UserPlus,          bg: "bg-blue-50",    color: "text-blue-600" },
  threshold: { icon: SlidersHorizontal, bg: "bg-amber-50",   color: "text-amber-600" },
  device:    { icon: Cpu,               bg: "bg-emerald-50", color: "text-emerald-600" },
};

type ActivityFeedProps = {
  items: readonly ActivityItem[];
  limit?: number;
};

export function ActivityFeed({ items, limit }: ActivityFeedProps) {
  const list = limit != null ? items.slice(0, limit) : items;

  return (
    <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_2px_12px_rgba(4,52,44,0.06)]">
      {list.map((item) => {
        const { icon: Icon, bg, color } = META[item.kind];
        return (
          <li key={item.id} className="flex items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-surface-muted/40">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bg}`}>
              <Icon className={`h-4 w-4 ${color}`} aria-hidden />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-[13px] font-medium text-foreground leading-snug">{item.message}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{item.timeLabel}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
