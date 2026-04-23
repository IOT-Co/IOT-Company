"use client";

import { PasswordInput } from "@/components/auth/PasswordInput";
import { authFieldClass, authLabelClass } from "@/components/auth/authFieldStyles";
import { Button } from "@/components/ui/Button";
import { getSafeInternalPath } from "@/lib/safe-callback-url";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const djangoPublicUrl =
  typeof process.env.NEXT_PUBLIC_DJANGO_API_URL === "string"
    ? process.env.NEXT_PUBLIC_DJANGO_API_URL.trim()
    : "";

const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "1";

export function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = getSafeInternalPath(
    searchParams.get("callbackUrl"),
    "/dashboard",
  );
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (searchParams.get("demo") === "1") {
      setEmail("owner@testogauge.local");
    }
  }, [searchParams]);

  function focusEmail() {
    queueMicrotask(() => emailRef.current?.focus());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
        callbackUrl,
      });
      if (res == null) {
        setError("Could not reach authentication. Refresh and try again.");
        setPending(false);
        focusEmail();
        return;
      }
      if (res.error) {
        setError("Invalid email or password. Please try again.");
        setPending(false);
        focusEmail();
        return;
      }
      if (!res.ok) {
        setError("Sign-in failed. Please try again.");
        setPending(false);
        focusEmail();
        return;
      }
      if (remember && typeof window !== "undefined") {
        try {
          window.localStorage.setItem("tg_remember", "1");
        } catch {
          /* ignore */
        }
      }
      window.location.assign(callbackUrl);
    } catch {
      setError("Something went wrong. Please try again.");
      setPending(false);
      focusEmail();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 space-y-5"
      aria-busy={pending}
    >
      {isDemoMode && searchParams.get("demo") === "1" ? (
        <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100/90">
          Sales demo: use password <span className="font-mono">demo12345</span> with the
          prefilled account.
        </p>
      ) : null}
      {isDemoMode && djangoPublicUrl ? (
        <div className="tg-card px-4 py-3 text-xs leading-relaxed text-muted">
          <p className="font-medium text-foreground">Demo accounts</p>
          <ul className="mt-2 list-inside list-disc space-y-0.5 text-muted-foreground">
            <li>
              <span className="font-mono text-foreground">
                owner@testogauge.local
              </span>{" "}
              / <span className="font-mono text-foreground">demo12345</span>
            </li>
            <li>
              <span className="font-mono text-foreground">
                engineer@testogauge.local
              </span>{" "}
              / <span className="font-mono text-foreground">demo12345</span>
            </li>
          </ul>
        </div>
      ) : !isDemoMode && !djangoPublicUrl ? (
        <p className="text-xs leading-relaxed text-muted">
          Sign in with an account you created on{" "}
          <Link href="/sign-up" className="text-accent hover:text-foreground">
            Sign up
          </Link>
          .
        </p>
      ) : null}
      <div>
        <label
          htmlFor="signin-email"
          className={authLabelClass}
        >
          Email
        </label>
        <input
          ref={emailRef}
          id="signin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={authFieldClass}
        />
      </div>
      <PasswordInput
        label="Password"
        inputId="signin-password"
        name="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={pending}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-border bg-background text-accent focus:ring-accent/40"
          />
          Remember me
        </label>
        <Link
          href="/forgot-password"
          className="text-sm font-medium text-accent hover:text-foreground"
        >
          Forgot password
        </Link>
      </div>
      {error ? (
        <p className="text-sm text-red-400/90" role="alert">
          {error}
        </p>
      ) : null}
      <Button type="submit" variant="primary" disabled={pending} className="w-full min-w-0">
        {pending ? (
          <span className="inline-flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
            Signing in…
          </span>
        ) : (
          "Sign in"
        )}
      </Button>
    </form>
  );
}
