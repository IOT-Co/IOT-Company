"use client";

import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type AssetPoint = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  status: string;
};

type ApiAsset = {
  id: number;
  name: string;
  latitude: number | null;
  longitude: number | null;
  status: string;
};

type CustomDotProps = {
  cx?: number;
  cy?: number;
  payload?: AssetPoint;
};

function CustomDot({ cx, cy, payload }: CustomDotProps) {
  if (cx == null || cy == null) return null;
  const isActive = payload?.status === "active";
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={7}
        fill={isActive ? "var(--color-accent, #3b82f6)" : "var(--color-muted, #6b7280)"}
        stroke="var(--color-background, #fff)"
        strokeWidth={2}
        opacity={0.9}
      />
    </g>
  );
}

type TooltipPayloadItem = {
  payload: AssetPoint;
};

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-sm border border-border bg-background px-3 py-2 text-xs shadow-lg">
      <p className="font-semibold text-foreground">{p.name}</p>
      <p className="mt-1 text-muted-foreground">
        {p.latitude.toFixed(4)}, {p.longitude.toFixed(4)}
      </p>
      <p className="mt-0.5 text-muted-foreground capitalize">{p.status}</p>
    </div>
  );
}

export function ProgramMapWidget() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const live = status === "authenticated" && !!base && !!token;

  const [points, setPoints] = useState<AssetPoint[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${base}/api/assets/?page_size=200`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        if (!res.ok) { setFailed(true); return; }
        const data = (await res.json()) as Paginated<ApiAsset>;
        const mapped = (data.results ?? [])
          .filter((a): a is ApiAsset & { latitude: number; longitude: number } =>
            a.latitude != null && a.longitude != null
          )
          .map((a) => ({
            id: a.id,
            name: a.name,
            latitude: a.latitude,
            longitude: a.longitude,
            status: a.status,
          }));
        setPoints(mapped);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [live, base, token]);

  if (!live) {
    return (
      <p className="text-xs text-muted-foreground">
        Sign in to see the program map.
      </p>
    );
  }

  if (failed) {
    return (
      <p className="text-xs text-muted-foreground">
        Could not load asset coordinates.
      </p>
    );
  }

  if (points === null) {
    return (
      <p className="text-xs text-muted-foreground animate-pulse">
        Loading coordinates…
      </p>
    );
  }

  if (points.length === 0) {
    return (
      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">
          No assets with GPS coordinates found.
        </p>
        <p className="text-[10px] text-muted-foreground/70">
          Set latitude and longitude on assets to enable the map.
        </p>
      </div>
    );
  }

  const lats = points.map((p) => p.latitude);
  const lngs = points.map((p) => p.longitude);
  const latPad = Math.max(0.5, (Math.max(...lats) - Math.min(...lats)) * 0.2);
  const lngPad = Math.max(0.5, (Math.max(...lngs) - Math.min(...lngs)) * 0.2);

  return (
    <div className="w-full">
      <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground/70">
        {points.length} asset{points.length !== 1 ? "s" : ""} with coordinates
      </p>
      <div className="h-28 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              opacity={0.4}
            />
            <XAxis
              dataKey="longitude"
              type="number"
              domain={[
                Math.min(...lngs) - lngPad,
                Math.max(...lngs) + lngPad,
              ]}
              tick={false}
              axisLine={false}
              tickLine={false}
              name="Longitude"
            />
            <YAxis
              dataKey="latitude"
              type="number"
              domain={[
                Math.min(...lats) - latPad,
                Math.max(...lats) + latPad,
              ]}
              tick={false}
              axisLine={false}
              tickLine={false}
              name="Latitude"
            />
            <Tooltip content={<CustomTooltip />} cursor={false} />
            <Scatter
              data={points}
              shape={<CustomDot />}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
