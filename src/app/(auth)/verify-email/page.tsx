"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function VerifyEmailContent() {
  const base = djangoApiBase();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [message, setMessage] = useState(
    token ? "" : "This link is missing a verification token.",
  );

  useEffect(() => {
    if (!token || !base) {
      setStatus("error");
      setMessage(
        !token
          ? "This link is missing a verification token."
          : "API not configured.",
      );
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${base}/api/auth/verify-email/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setStatus("success");
          setMessage(
            (data as { detail?: string }).detail ??
              "Email verified successfully.",
          );
          setTimeout(() => router.push("/sign-in"), 3000);
        } else {
          setStatus("error");
          setMessage(
            (data as { detail?: string }).detail ??
              "This verification link is invalid or has expired.",
          );
        }
      } catch {
        setStatus("error");
        setMessage("Network error. Please try again.");
      }
    })();
  }, [token, base, router]);

  if (status === "loading") {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Verifying your email…
        </h1>
        <p className="mt-3 text-sm text-muted">Please wait a moment.</p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
          Email verified
        </h1>
        <p className="mt-3 text-sm text-muted">{message}</p>
        <p className="mt-2 text-sm text-muted">Redirecting to sign in…</p>
        <div className="mt-6">
          <Button href="/sign-in" variant="primary">
            Sign in now
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
        Verification failed
      </h1>
      <p className="mt-3 text-sm text-muted">{message}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button href="/sign-in" variant="primary">
          Go to sign in
        </Button>
        <Button href="/sign-up" variant="outline">
          Create a new account
        </Button>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
