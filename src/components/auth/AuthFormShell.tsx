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
    <article className="relative overflow-hidden rounded-[1.375rem] border border-[#0f172a]/[0.08] bg-white/90 shadow-[0_1px_0_rgba(255,255,255,0.85)_inset,0_22px_56px_-18px_rgba(15,23,42,0.10),0_10px_28px_-12px_rgba(15,23,42,0.06)] ring-1 ring-[#0f172a]/[0.03] backdrop-blur-[2px]">
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-44 w-44 rounded-full bg-[#60a5fa]/18 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-[#2563eb]/10 blur-3xl"
        aria-hidden
      />

      <div className="relative h-1.5 overflow-hidden bg-[#dfece6]">
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0f172a] via-[#2563eb] to-[#60a5fa]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 to-transparent"
          aria-hidden
        />
      </div>

      <div className="relative px-6 pb-5 pt-5 sm:px-8 sm:pb-6 sm:pt-6">
        <header className="flex gap-3 sm:gap-4">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#eff6ff] via-[#dbeafe] to-[#c5e9dc] text-[#0f172a] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] ring-1 ring-[#0f172a]/[0.07] sm:h-11 sm:w-11"
            aria-hidden
          >
            <Icon className="h-4 w-4 sm:h-[1.1rem] sm:w-[1.1rem]" strokeWidth={1.65} />
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2563eb]">{eyebrow}</p>
            <h1 className="mt-1 text-[1.5rem] font-semibold leading-[1.15] tracking-tight text-[#0f172a] sm:text-[1.65rem]">
              {title}
            </h1>
            <p className="mt-1.5 hidden max-w-[22rem] text-sm leading-relaxed text-[#0f172a]/64 sm:block">{subtitle}</p>
          </div>
        </header>

        <div className="mt-1">{children}</div>
      </div>
    </article>
  );
}
