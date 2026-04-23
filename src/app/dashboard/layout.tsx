import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { DashboardShellClient } from "./DashboardShellClient";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "TESTOGAUGE client dashboard—monitoring programs, usage, and billing.",
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) {
    redirect("/sign-in");
  }

  return (
    <div className="flex min-h-[100dvh] flex-1 flex-col bg-background md:flex-row">
      <DashboardSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <DashboardTopBar />
        <DashboardShellClient>
          <div className="flex-1 overflow-auto px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </DashboardShellClient>
      </div>
    </div>
  );
}
