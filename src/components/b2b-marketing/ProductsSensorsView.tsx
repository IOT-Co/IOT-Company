"use client";

import { B2BCard } from "@/components/b2b-marketing/B2BCard";
import { B2BSection } from "@/components/b2b-marketing/B2BSection";
import { B2BSectionHeading } from "@/components/b2b-marketing/B2BSectionHeading";
import {
  B2B_MONITORING_PRODUCTS,
  B2B_PROCESS_PRODUCTS,
  B2B_SENSOR_FILTERS,
  type B2BProductFilter,
  type B2BProductItem,
} from "@/lib/b2b-marketing/products-sensors";
import Link from "next/link";
import { useMemo, useState } from "react";

function matchesFilter(item: B2BProductItem, f: B2BProductFilter): boolean {
  if (f === "all") return true;
  const tags = Array.isArray(item.filter) ? item.filter : [item.filter];
  return tags.includes(f);
}

function IconGauge({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle cx="24" cy="28" r="14" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <path d="M24 28V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 28l6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function IconWave({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        d="M6 28c6-8 12 8 18 0s12 8 18 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProductIcon({ name }: { name: string }) {
  const cls = "h-10 w-10 shrink-0 text-[#2563eb]";
  const lower = name.toLowerCase();
  if (lower.includes("pressure") || lower.includes("flow") || lower.includes("level")) {
    return <IconWave className={cls} />;
  }
  return <IconGauge className={cls} />;
}


export function ProductsSensorsView() {
  const [filter, setFilter] = useState<B2BProductFilter>("all");
  const [sort, setSort] = useState<"name" | "group">("name");

  const geoFiltered = useMemo(() => {
    let list = B2B_MONITORING_PRODUCTS.filter((p) => matchesFilter(p, filter));
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [filter, sort]);

  const procFiltered = useMemo(() => {
    let list = B2B_PROCESS_PRODUCTS.filter((p) => matchesFilter(p, filter));
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [filter, sort]);

  return (
    <>
      <B2BSection variant="warm" pad="md" className="border-b border-[#0f172a]/10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2563eb]">Catalog</p>
        <h1 className="mt-2 font-[family-name:var(--font-b2b-display)] text-3xl font-semibold leading-tight tracking-tight text-[#0f172a] sm:text-4xl">
          Sensors & transmitters
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#0f172a]/75 sm:text-base">
          Commercial environmental sensors for temperature, humidity, and environmental monitoring
          — paired with cloud connectivity, smart alerting, and automated compliance reports.
        </p>

        <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {B2B_SENSOR_FILTERS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors duration-200 ${
                  filter === chip.id
                    ? "border-[#2563eb] bg-[#2563eb] text-white"
                    : "border-[#0f172a]/15 bg-white text-[#0f172a]/75 hover:border-[#2563eb]/40"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-[#0f172a]/80">
            <span className="sr-only">Sort</span>
            <span className="hidden sm:inline">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "name" | "group")}
              className="rounded-lg border border-[#0f172a]/15 bg-white px-3 py-2 text-sm font-medium text-[#0f172a] shadow-sm"
            >
              <option value="name">Name (A–Z)</option>
              <option value="group">Catalog order</option>
            </select>
          </label>
        </div>
      </B2BSection>

      <B2BSection variant="white" pad="md">
        <B2BSectionHeading
          eyebrow="Environmental sensors"
          title="Precision monitoring for commercial spaces"
        />
        {geoFiltered.length === 0 ? (
          <p className="mt-6 text-sm text-[#0f172a]/65">No products in this filter group.</p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {geoFiltered.map((p) => (
              <B2BCard
                key={p.name}
                href={p.slug ? `/products/${p.slug}` : undefined}
                className={`group flex h-full gap-4 ${p.slug ? "hover:border-[#2563eb]/40 hover:shadow-md" : ""}`}
              >
                <ProductIcon name={p.name} />
                <div className="min-w-0 flex-1">
                  <h3 className={`font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a] ${p.slug ? "group-hover:text-[#2563eb]" : ""}`}>
                    {p.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#0f172a]/72">{p.desc}</p>
                  {p.slug && (
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563eb]/70 group-hover:text-[#2563eb]">
                      View details →
                    </span>
                  )}
                </div>
              </B2BCard>
            ))}
          </div>
        )}
      </B2BSection>

      <B2BSection variant="warm" pad="md">
        <B2BSectionHeading
          eyebrow="Process & environmental"
          title="Process transmitters and environmental sensing"
        />
        {procFiltered.length === 0 ? (
          <p className="mt-6 text-sm text-[#0f172a]/65">No products in this filter group.</p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {procFiltered.map((p) => (
              <B2BCard
                key={p.name}
                href={p.slug ? `/products/${p.slug}` : undefined}
                className={`group flex h-full gap-4 ${p.slug ? "hover:border-[#2563eb]/40 hover:shadow-md" : ""}`}
              >
                <ProductIcon name={p.name} />
                <div className="min-w-0 flex-1">
                  <h3 className={`font-[family-name:var(--font-b2b-display)] text-base font-semibold text-[#0f172a] ${p.slug ? "group-hover:text-[#2563eb]" : ""}`}>
                    {p.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#0f172a]/72">{p.desc}</p>
                  {p.slug && (
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2563eb]/70 group-hover:text-[#2563eb]">
                      View details →
                    </span>
                  )}
                </div>
              </B2BCard>
            ))}
          </div>
        )}
      </B2BSection>

      <B2BSection variant="white" pad="md" className="border-t border-[#0f172a]/10">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-[family-name:var(--font-b2b-display)] text-lg font-semibold text-[#0f172a] sm:text-xl">
              Need help selecting?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#0f172a]/70">
              Our application engineers match sensor types, ranges, and redundancy to your design basis.
            </p>
          </div>
          <div className="flex w-full flex-shrink-0 flex-wrap gap-3 sm:w-auto sm:justify-end">
            <Link
              href="/contact?topic=application"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0f172a] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#2563eb]"
            >
              Application form
            </Link>
            <Link
              href="/resources"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#0f172a]/20 px-5 py-2.5 text-sm font-semibold text-[#0f172a] transition-colors duration-200 hover:border-[#2563eb]/45"
            >
              Download catalog
            </Link>
          </div>
        </div>
      </B2BSection>
    </>
  );
}
