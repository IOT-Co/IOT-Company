import { ExternalLink, Filter, Search } from "lucide-react";
import Link from "next/link";

const tips = [
  {
    icon: Search,
    title: "Search the directory",
    body: "Match titles, summaries, and detail text—handy for standards numbers or publisher names.",
  },
  {
    icon: Filter,
    title: "Filter by discipline",
    body: "Use tags like food safety, pharmaceutical, or compliance to focus on what your program needs.",
  },
  {
    icon: ExternalLink,
    title: "Open the source",
    body: "Each card links to the official site for access, pricing, and registration on their terms.",
  },
] as const;

export function ResourcesIntroStrip() {
  return (
    <section
      className="border-b border-border bg-gradient-to-b from-surface/80 to-background"
      aria-label="How to use this directory"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-6 md:grid-cols-3 md:gap-8">
          {tips.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="tg-card border-border/80 p-5 sm:p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/12 text-accent">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h2 className="mt-4 font-display text-base font-semibold text-foreground">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-muted md:mt-10">
          Suggest another resource or ask about integrations —{" "}
          <Link
            href="/contact"
            className="font-medium text-accent underline-offset-4 hover:underline"
          >
            contact us
          </Link>{" "}
          or read the{" "}
          <Link
            href="/docs"
            className="font-medium text-accent underline-offset-4 hover:underline"
          >
            documentation
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
