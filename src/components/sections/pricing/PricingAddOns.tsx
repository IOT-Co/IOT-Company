import { FadeInView } from "@/components/ui/Motion";
import {
  Package,
  Database,
  MessageSquare,
  FileText,
  Palette,
  RefreshCw,
  Users,
  Code,
} from "lucide-react";

const ADD_ONS = [
  {
    icon: Package,
    title: "Additional device packs",
    body: "Expand beyond your plan's device limit with add-on hardware bundles.",
  },
  {
    icon: Database,
    title: "Extended data retention",
    body: "Retain historical readings for up to 5 years for long-term compliance.",
  },
  {
    icon: MessageSquare,
    title: "SMS alert credits",
    body: "Bulk SMS credits for high-volume alert notifications across large teams.",
  },
  {
    icon: FileText,
    title: "Custom report templates",
    body: "Branded compliance reports tailored to your audit and regulatory format.",
  },
  {
    icon: Palette,
    title: "White-label dashboard",
    body: "Add your logo and brand colors to client-facing monitoring dashboards.",
  },
  {
    icon: RefreshCw,
    title: "Priority hardware replacement",
    body: "Next-business-day device swap for any hardware failure or damage.",
  },
  {
    icon: Users,
    title: "Dedicated onboarding",
    body: "Hands-on setup support and training for your team at each location.",
  },
  {
    icon: Code,
    title: "REST API access",
    body: "Full API access for integrating EnviroWatch data into your own systems.",
  },
] as const;

export function PricingAddOns() {
  return (
    <section className="border-b border-border py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInView className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Optional services
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
            Add capacity, expertise, and field support without compromising a
            single monitoring architecture.
          </p>
        </FadeInView>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADD_ONS.map((item, i) => {
            const Icon = item.icon;
            return (
              <FadeInView key={item.title} delay={i * 0.04}>
                <div className="tg-card flex flex-col gap-4 px-5 py-5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-muted">
                    <Icon className="h-4.5 w-4.5 text-accent" aria-hidden />
                  </div>
                  <div>
                    <p className="font-display text-sm font-semibold tracking-tight text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {item.body}
                    </p>
                  </div>
                </div>
              </FadeInView>
            );
          })}
        </div>
      </div>
    </section>
  );
}
