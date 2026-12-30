import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell requiredRole="employer">{children}</DashboardShell>;
}
