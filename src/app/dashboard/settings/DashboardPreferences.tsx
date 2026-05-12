"use client";

import {
  DASHBOARD_WIDGET_IDS,
  DASHBOARD_WIDGET_LABELS,
  DEFAULT_DASHBOARD_LAYOUT,
  type DashboardLayout,
  type DashboardWidgetId,
} from "@/lib/dashboard/layoutStorage";
import { djangoApiBase } from "@/lib/api/django";
import { useDashboardLayout } from "@/lib/dashboard/useDashboardLayout";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";

const toggles = [
  { id: "email_alerts", label: "Email alerts" },
  {
    id: "sms_alerts",
    label: "SMS alerts",
    hint: "Outbound SMS is not enabled in this deployment. Your preference is saved for when your organization connects an enterprise gateway.",
  },
  { id: "critical_only_email", label: "Critical-only email" },
  { id: "daily_summary_email", label: "Daily summary emails" },
  { id: "weekly_report_email", label: "Weekly report emails" },
] as const;

const NOTIFICATION_PREFS_KEY = "ew_notification_prefs";

const defaultNotificationPrefs: Record<(typeof toggles)[number]["id"], boolean> =
  {
    email_alerts: true,
    sms_alerts: false,
    critical_only_email: false,
    daily_summary_email: false,
    weekly_report_email: false,
  };

function readNotificationPrefs(): Record<
  (typeof toggles)[number]["id"],
  boolean
> {
  if (typeof window === "undefined") return { ...defaultNotificationPrefs };
  try {
    const raw = window.localStorage.getItem(NOTIFICATION_PREFS_KEY);
    if (!raw) return { ...defaultNotificationPrefs };
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const next = { ...defaultNotificationPrefs };
    for (const t of toggles) {
      const v = parsed[t.id];
      if (typeof v === "boolean") next[t.id] = v;
    }
    return next;
  } catch {
    return { ...defaultNotificationPrefs };
  }
}

function writeNotificationPrefs(
  prefs: Record<(typeof toggles)[number]["id"], boolean>,
) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(NOTIFICATION_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* ignore quota / private mode */
  }
}

function SortableWidgetItem({
  id,
  label,
  visible,
  onToggle,
}: {
  id: DashboardWidgetId;
  label: string;
  visible: boolean;
  onToggle: (id: DashboardWidgetId) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  // dnd-kit requires dynamic transform/transition values that can't be Tailwind classes.
  // Setting them imperatively avoids the JSX style-prop lint warning.
  const itemRef = useCallback(
    (node: HTMLLIElement | null) => {
      setNodeRef(node);
      if (!node) return;
      node.style.transform = CSS.Transform.toString(transform) ?? "";
      node.style.transition = transition ?? "";
      node.style.opacity = isDragging ? "0.5" : "1";
    },
    [setNodeRef, transform, transition, isDragging],
  );

  return (
    <li
      ref={itemRef}
      className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface/40 px-3 py-2"
    >
      <button
        type="button"
        className="cursor-grab touch-none text-muted-foreground hover:text-foreground active:cursor-grabbing"
        aria-label="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button
        type="button"
        role="switch"
        aria-checked={visible}
        onClick={() => onToggle(id)}
        className={`relative h-6 w-10 shrink-0 rounded-full border transition-colors ${
          visible ? "border-accent/50 bg-accent/25" : "border-border bg-surface"
        }`}
        title={visible ? "Hide section" : "Show section"}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-foreground transition-transform ${
            visible ? "left-5" : "left-0.5"
          }`}
        />
      </button>
      <span className="min-w-0 flex-1 text-sm text-foreground">{label}</span>
    </li>
  );
}

export function DashboardPreferences() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const apiLive = status === "authenticated" && !!base && !!token;

  const [on, setOn] = useState<Record<string, boolean>>(() => ({
    ...defaultNotificationPrefs,
  }));

  useEffect(() => {
    if (!apiLive || !base || !token) {
      setOn(readNotificationPrefs());
      return;
    }
    let c = false;
    (async () => {
      const res = await fetch(`${base}/api/auth/me/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (c || !res.ok) return;
      const data = (await res.json()) as {
        notification_preferences?: Record<string, boolean>;
      };
      const np = data.notification_preferences ?? {};
      setOn({ ...defaultNotificationPrefs, ...np });
    })();
    return () => {
      c = true;
    };
  }, [apiLive, base, token]);

  const { layout, ready, canSync, persistLayout, resetLayout } =
    useDashboardLayout();
  const [draftOrder, setDraftOrder] = useState<DashboardWidgetId[]>([
    ...DASHBOARD_WIDGET_IDS,
  ]);
  const [draftHidden, setDraftHidden] = useState<Set<DashboardWidgetId>>(
    () => new Set(),
  );
  const [saveMsg, setSaveMsg] = useState<"idle" | "ok" | "err">("idle");
  const [activeId, setActiveId] = useState<DashboardWidgetId | null>(null);

  useEffect(() => {
    if (!ready) return;
    setDraftOrder([...layout.order]);
    setDraftHidden(new Set(layout.hidden));
  }, [ready, layout]);

  const toggleHidden = useCallback((id: DashboardWidgetId) => {
    setDraftHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setSaveMsg("idle");
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as DashboardWidgetId);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (!over || active.id === over.id) return;
    setDraftOrder((order) => {
      const oldIndex = order.indexOf(active.id as DashboardWidgetId);
      const newIndex = order.indexOf(over.id as DashboardWidgetId);
      return arrayMove(order, oldIndex, newIndex);
    });
    setSaveMsg("idle");
  }, []);

  const saveLayout = useCallback(async () => {
    const next: DashboardLayout = {
      version: 1,
      order: draftOrder,
      hidden: [...draftHidden],
    };
    const ok = await persistLayout(next);
    setSaveMsg(ok ? "ok" : "err");
  }, [draftOrder, draftHidden, persistLayout]);

  return (
    <section className="tg-card p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Notifications
      </p>
      <p className="mt-2 text-sm text-muted">
        Stored on your account when the Django API is linked; otherwise saved in this
        browser.
      </p>
      <ul className="mt-6 space-y-4">
        {toggles.map((t) => (
          <li key={t.id} className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <span className="text-sm text-foreground">{t.label}</span>
              {"hint" in t && t.hint ? (
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {t.hint}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!!on[t.id]}
              title={on[t.id] ? `Disable ${t.label}` : `Enable ${t.label}`}
              onClick={() => {
                setOn((s) => {
                  const next = { ...s, [t.id]: !s[t.id] };
                  writeNotificationPrefs(
                    next as Record<(typeof toggles)[number]["id"], boolean>,
                  );
                  if (apiLive && base && token) {
                    void fetch(`${base}/api/auth/me/`, {
                      method: "PATCH",
                      headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({
                        notification_preferences: { [t.id]: next[t.id] },
                      }),
                    }).then((res) => {
                      if (!res.ok && process.env.NODE_ENV === "development") {
                        console.warn("[preferences] Failed to sync notification preference to API:", res.status);
                      }
                    }).catch((err) => {
                      if (process.env.NODE_ENV === "development") {
                        console.warn("[preferences] Network error syncing notification preference:", err);
                      }
                    });
                  }
                  return next;
                });
              }}
              className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
                on[t.id]
                  ? "border-accent/50 bg-accent/25"
                  : "border-border bg-surface"
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-foreground transition-transform ${
                  on[t.id] ? "left-6" : "left-0.5"
                }`}
              />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-8 border-t border-border pt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Dashboard layout
        </p>
        <p className="mt-2 text-sm text-muted">
          Show or hide overview sections and change their order.{" "}
          {canSync
            ? "Saved to your account when the API is reachable."
            : "Saved in this browser until you sign in with the backend linked."}
        </p>
        {!ready ? (
          <p className="mt-4 text-sm text-muted">Loading layout…</p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={draftOrder} strategy={verticalListSortingStrategy}>
              <ul className="mt-6 space-y-2">
                {draftOrder.map((id) => (
                  <SortableWidgetItem
                    key={id}
                    id={id}
                    label={DASHBOARD_WIDGET_LABELS[id]}
                    visible={!draftHidden.has(id)}
                    onToggle={toggleHidden}
                  />
                ))}
              </ul>
            </SortableContext>
            <DragOverlay>
              {activeId ? (
                <div className="flex items-center gap-2 rounded-lg border border-accent/40 bg-surface px-3 py-2 shadow-lg">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-foreground">
                    {DASHBOARD_WIDGET_LABELS[activeId]}
                  </span>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void saveLayout()}
            disabled={!ready}
            className="rounded-sm border border-accent/40 bg-accent/15 px-4 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-40"
          >
            Save layout
          </button>
          <button
            type="button"
            onClick={() => {
              resetLayout();
              const defaults: DashboardLayout = {
                ...DEFAULT_DASHBOARD_LAYOUT,
                order: [...DEFAULT_DASHBOARD_LAYOUT.order],
              };
              void persistLayout(defaults).then((ok) => {
                setSaveMsg(ok ? "ok" : "err");
              });
            }}
            disabled={!ready}
            className="rounded-sm border border-border px-4 py-2 text-sm text-muted hover:text-foreground disabled:opacity-40"
          >
            Reset to default
          </button>
        </div>
        {saveMsg === "ok" ? (
          <p className="mt-2 text-xs text-success">Layout saved.</p>
        ) : null}
        {saveMsg === "err" ? (
          <p className="mt-2 text-xs text-warning">
            Could not sync to the server; layout kept in this browser only.
          </p>
        ) : null}
      </div>
      <div className="mt-8 border-t border-border pt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Accent
        </p>
        <p className="mt-2 text-sm text-muted">
          Brand accent locked for EnviroWatch deployments; tenant theming
          available for Enterprise programs.
        </p>
      </div>
    </section>
  );
}
