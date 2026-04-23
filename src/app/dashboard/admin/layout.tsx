import { AdminShellGate } from "@/components/dashboard/admin/AdminShellGate";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShellGate>{children}</AdminShellGate>;
}
