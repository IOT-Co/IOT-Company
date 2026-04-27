import Link from "next/link";
import { B2BContainer } from "@/components/b2b-marketing/B2BContainer";

export type B2BBreadcrumbItem = { label: string; href?: string };

type B2BBreadcrumbProps = {
  items: B2BBreadcrumbItem[];
};

export function B2BBreadcrumb({ items }: B2BBreadcrumbProps) {
  return (
    <nav
      className="border-b border-[#04342c]/10 bg-[#e1f5ee]/55"
      aria-label="Breadcrumb"
    >
      <B2BContainer className="py-3 text-sm">
        <ol className="flex flex-wrap items-center gap-2 text-[#04342c]/70">
          {items.map((item, i) => (
            <li key={`${item.label}-${i}`} className="flex items-center gap-2">
              {i > 0 ? <span className="text-[#04342c]/35" aria-hidden>/</span> : null}
              {item.href ? (
                <Link href={item.href} className="font-medium text-[#0f6e56] hover:text-[#04342c]">
                  {item.label}
                </Link>
              ) : (
                <span className="font-medium text-[#04342c]">{item.label}</span>
              )}
            </li>
          ))}
        </ol>
      </B2BContainer>
    </nav>
  );
}
