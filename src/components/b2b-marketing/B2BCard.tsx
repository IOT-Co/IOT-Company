import Link from "next/link";
import type { ReactNode } from "react";

type B2BCardProps = {
  children: ReactNode;
  className?: string;
  /** When provided, the card renders as a Next.js Link instead of a div. */
  href?: string;
};

const BASE = "b2b-card bg-white p-5 transition-shadow duration-200 ease-out motion-reduce:transition-none sm:p-6";

export function B2BCard({ children, className = "", href }: B2BCardProps) {
  if (href) {
    return (
      <Link
        href={href}
        prefetch={false}
        className={`block ${BASE} ${className}`}
      >
        {children}
      </Link>
    );
  }
  return (
    <div className={`${BASE} ${className}`}>
      {children}
    </div>
  );
}
