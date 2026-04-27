import type { ReactNode } from "react";

type B2BCardProps = {
  children: ReactNode;
  className?: string;
};

export function B2BCard({ children, className = "" }: B2BCardProps) {
  return (
    <div
      className={`b2b-card bg-white p-5 transition-shadow duration-200 ease-out motion-reduce:transition-none sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}
