"use client";

import { CriticalAlertsBanner } from "@/components/dashboard/CriticalAlertsBanner";
import { DemoModeBanner } from "@/components/dashboard/DemoModeBanner";
import { JwtDataPlaneBanner } from "@/components/dashboard/JwtDataPlaneBanner";
import { NewDeviceToast } from "@/components/dashboard/NewDeviceToast";
import { OnboardingChecklistWidget } from "@/components/dashboard/OnboardingChecklistWidget";

export function DashboardShellClient({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DemoModeBanner />
      <JwtDataPlaneBanner />
      <CriticalAlertsBanner />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
      <OnboardingChecklistWidget />
      <NewDeviceToast />
    </>
  );
}
