"use client";

import { productIcons } from "@/lib/product-icons";
import { PRODUCT_CATEGORY_LABELS } from "@/lib/constants";
import type { Product } from "@/lib/types";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { MouseEvent } from "react";

type ProductCardProps = {
  product: Product;
  learnMoreHref?: string;
};

export function ProductCard({ product, learnMoreHref }: ProductCardProps) {
  const Icon = productIcons[product.icon];
  const reduce = useReducedMotion();
  const href = learnMoreHref ?? `/products/${product.id}`;

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(
    useTransform(my, [-0.5, 0.5], reduce ? [0, 0] : [7, -7]),
    { stiffness: 280, damping: 32 },
  );
  const rotateY = useSpring(
    useTransform(mx, [-0.5, 0.5], reduce ? [0, 0] : [-9, 9]),
    { stiffness: 280, damping: 32 },
  );

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  function handleLeave() {
    mx.set(0);
    my.set(0);
  }

  return (
    <Link
      href={href}
      prefetch={false}
      className="block text-inherit no-underline outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div
        className="perspective-[1200px]"
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        <motion.article
          className="group tg-card--interactive relative flex h-full flex-col tg-card p-6 transition-[border-color,background-color,box-shadow] duration-200 hover:border-accent/30"
          style={{
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
          }}
          whileHover={
            reduce
              ? undefined
              : {
                  y: -5,
                  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                }
          }
        >
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface-hover/80 text-accent transition-[border-color,background-color] duration-200 group-hover:border-accent/25">
            <Icon className="h-6 w-6" strokeWidth={1.25} aria-hidden />
          </div>
          <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
            {product.name}
          </h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.categories.map((c) => (
              <span
                key={c}
                className="rounded-sm border border-border/80 bg-surface-muted/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground"
              >
                {PRODUCT_CATEGORY_LABELS[c]}
              </span>
            ))}
          </div>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
            {product.shortDescription}
          </p>
          <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-accent transition-colors group-hover:text-foreground">
            Learn more
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </span>
        </motion.article>
      </div>
    </Link>
  );
}
