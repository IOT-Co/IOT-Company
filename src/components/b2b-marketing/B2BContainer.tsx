import type { ReactNode } from "react";

type B2BContainerProps = {
  children: ReactNode;
  className?: string;
};

/** Max-width content well for B2B marketing pages. */
export function B2BContainer({ children, className = "" }: B2BContainerProps) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>;
}
