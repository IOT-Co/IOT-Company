import { Button } from "@/components/ui/Button";
import { SITE } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-4 py-20">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
        404
      </p>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-center text-sm text-muted">
        The page you requested is not part of the {SITE.name} site or has
        moved. Check the URL or return to monitoring programs.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
        <Button href="/" variant="primary">
          Marketing home
        </Button>
        <Button href="/dashboard" variant="outline">
          Dashboard
        </Button>
        <Button href="/contact" variant="ghost">
          Contact
        </Button>
      </div>
    </div>
  );
}
