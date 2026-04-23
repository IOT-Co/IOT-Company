"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

type CatalogLegacyIdRedirectProps = {
  basePath: string;
  validIds: readonly string[];
};

/**
 * Old catalog URLs used `?id=`. Redirect to `/events/[id]` or `/resources/[id]`.
 */
export function CatalogLegacyIdRedirect({
  basePath,
  validIds,
}: CatalogLegacyIdRedirectProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const allowed = useMemo(() => new Set(validIds), [validIds]);

  useEffect(() => {
    const id = searchParams.get("id");
    if (!id || !allowed.has(id)) return;
    const base = basePath.replace(/\/$/, "");
    router.replace(`${base}/${id}`);
  }, [searchParams, router, basePath, allowed]);

  return null;
}
