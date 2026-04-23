"use client";

import { djangoApiBase, type Paginated } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type ApiDeviceType = {
  id: number;
  slug: string;
  name: string;
};

function DeviceTypesInner({
  base,
  token,
}: {
  base: string;
  token: string;
}) {
  const [types, setTypes] = useState<ApiDeviceType[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`${base}/api/device-types/`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (cancelled) return;
      if (!res.ok) {
        setTypes([]);
        return;
      }
      const data = (await res.json()) as Paginated<ApiDeviceType>;
      setTypes(data.results ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [base, token]);

  if (!types?.length) return null;

  return (
    <div className="mb-10 tg-card p-4 text-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        Registered in API
      </p>
      <p className="mt-2 text-muted">
        {types.length} device type{types.length === 1 ? "" : "s"} from{" "}
        <code className="text-xs">/api/device-types/</code>:{" "}
        {types.map((t) => t.slug).join(", ")}.
      </p>
    </div>
  );
}

export function DeviceTypesFromApi() {
  const { data: session, status } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;

  if (status !== "authenticated" || !base || !token) {
    return null;
  }

  return <DeviceTypesInner base={base} token={token} />;
}
