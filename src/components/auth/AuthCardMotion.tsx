"use client";

import { useReducedMotionAfterMount } from "@/components/ui/Motion";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function AuthCardMotion({ children }: { children: ReactNode }) {
  const reduce = useReducedMotionAfterMount();

  return (
    <div className="relative">
      {!reduce ? (
        <motion.div
          className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[min(58vw,300px)] w-[min(58vw,300px)] -translate-x-1/2 rounded-full bg-[#5dcaa5]/18 blur-[88px]"
          animate={{
            opacity: [0.32, 0.48, 0.32],
            scale: [1, 1.07, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          aria-hidden
        />
      ) : null}
      {reduce ? (
        <div>{children}</div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease }}
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}
