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
    <div className="flex min-h-[100dvh] flex-1 flex-col bg-[#e4ede8] md:flex-row">
      <DashboardSidebar />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col" style={{ background: "#f4f8f6" }}>
        <DashboardTopBar />
        <DashboardShellClient>
          <div className="flex-1 overflow-auto px-4 py-7 sm:px-6 sm:py-8 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </div>
        </DashboardShellClient>
      </div>
    </div>
  );
}
