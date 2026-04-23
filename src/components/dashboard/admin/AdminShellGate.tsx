"use client";

import { Button } from "@/components/ui/Button";
import { useSession } from "next-auth/react";
import Link from "next/link";

export function AdminShellGate({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <p className="p-8 text-sm text-muted">Loading session…</p>;
  }

  if (!session?.user?.isStaff) {
    return (
      <div className="mx-auto max-w-lg space-y-4 p-8">
        <h1 className="font-display text-xl font-semibold text-foreground">
          Internal provisioning
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          Restricted to Django <strong>staff</strong>. Use{" "}
          <Link href="/dashboard/devices" className="text-accent hover:underline">
            Devices
          </Link>{" "}
          for standard registration.
        </p>
        <Button href="/dashboard" variant="outline">
          Back to dashboard
        </Button>
      </div>
    );
  }

  return <div className="space-y-8">{children}</div>;
}
