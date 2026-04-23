"use client";

import { Button } from "@/components/ui/Button";
import { djangoApiBase } from "@/lib/api/django";
import { useSession } from "next-auth/react";
import { useState } from "react";

/**
 * Stripe Customer Portal CTA — calls the backend to create a portal session,
 * then redirects the user. Falls back to the static URL if no Stripe key is configured.
 */
export function BillingStripeCta() {
  const { data: session } = useSession();
  const base = djangoApiBase();
  const token = session?.accessToken;
  const isOwner = session?.user?.role === "owner" || session?.user?.isStaff;

  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOwner || !base || !token) return null;

  async function openPortal() {
    setError(null);
    setPending(true);
    try {
      const res = await fetch(`${base}/api/billing/portal-session/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError((data as { detail?: string }).detail ?? "Could not open billing portal.");
        setPending(false);
        return;
      }
      const url = (data as { url?: string }).url;
      if (url) {
        window.location.href = url;
      }
    } catch {
      setError("Network error.");
      setPending(false);
    }
  }

  return (
    <div className="mt-8 rounded-sm border border-accent/30 bg-accent/5 px-5 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        Billing portal
      </p>
      <p className="mt-2 text-sm text-muted">
        Manage your subscription, update payment methods, and download invoices.
      </p>
      {error ? <p className="mt-2 text-sm text-red-400/90">{error}</p> : null}
      <Button
        type="button"
        variant="primary"
        className="mt-4"
        disabled={pending}
        onClick={openPortal}
      >
        {pending ? "Opening…" : "Open billing portal"}
      </Button>
    </div>
  );
}
