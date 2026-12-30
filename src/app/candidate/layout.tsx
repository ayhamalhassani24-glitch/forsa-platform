import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function CandidateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardShell requiredRole="candidate">{children}</DashboardShell>;
}
