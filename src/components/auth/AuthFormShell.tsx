import { Lock, UserPlus } from "lucide-react";
import type { ReactNode } from "react";

type AuthFormShellProps = {
  variant: "sign-in" | "sign-up";
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthFormShell({
  variant,
  eyebrow,
  title,
  subtitle,
  children,
}: AuthFormShellProps) {
  const Icon = variant === "sign-in" ? Lock : UserPlus;

  return (
    <article className="relative overflow-hidden rounded-[1.375rem] border border-[#04342c]/[0.08] bg-white/90 shadow-[0_1px_0_rgba(255,255,255,0.85)_inset,0_22px_56px_-18px_rgba(4,52,44,0.14),0_10px_28px_-12px_rgba(4,52,44,0.07)] ring-1 ring-[#04342c]/[0.03] backdrop-blur-[2px]">
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-44 w-44 rounded-full bg-[#5dcaa5]/18 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-[#0f6e56]/10 blur-3xl"
        aria-hidden
      />

      <div className="relative h-1.5 overflow-hidden bg-[#dfece6]">
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#04342c] via-[#0f6e56] to-[#5dcaa5]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 to-transparent"
          aria-hidden
        />
      </div>

      <div className="relative px-7 pb-8 pt-7 sm:px-9 sm:pb-9 sm:pt-8">
        <header className="flex gap-4 sm:gap-5">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ecf8f3] via-[#dff4eb] to-[#c5e9dc] text-[#04342c] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] ring-1 ring-[#04342c]/[0.07] sm:h-12 sm:w-12"
            aria-hidden
          >
            <Icon className="h-[1.15rem] w-[1.15rem] sm:h-5 sm:w-5" strokeWidth={1.65} />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0f6e56]">{eyebrow}</p>
            <h1 className="mt-1.5 text-[1.7rem] font-semibold leading-[1.15] tracking-tight text-[#04342c] sm:text-[1.85rem]">
              {title}
            </h1>
            <p className="mt-2 max-w-[22rem] text-[0.9375rem] leading-relaxed text-[#04342c]/64">{subtitle}</p>
          </div>
        </header>

        <div className="mt-1">{children}</div>
      </div>
    </article>
  );
}
