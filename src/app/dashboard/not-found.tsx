import { Button } from "@/components/ui/Button";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Not found",
};

export default function DashboardNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        404
      </p>
      <h1 className="mt-4 font-display text-xl font-semibold text-foreground">
        Dashboard page not found
      </h1>
      <p className="mt-3 text-sm text-muted">
        That path is not part of the client dashboard. Check the URL or return
        to the overview.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button href="/dashboard" variant="primary">
          Overview
        </Button>
        <Button href="/dashboard/support" variant="outline">
          Support
        </Button>
      </div>
    </div>
  );
}
