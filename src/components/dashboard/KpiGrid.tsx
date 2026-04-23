import type { ReactNode } from "react";

type KpiGridProps = {
  children: ReactNode;
  className?: string;
};

export function KpiGrid({ children, className = "" }: KpiGridProps) {
  return (
    <div
      className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-4 ${className}`}
    >
      {children}
    </div>
  );
}
