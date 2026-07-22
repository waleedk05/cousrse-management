import { DashboardShell } from "@/components/layout/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }) {
  // Lite version: No setup checks needed
  return <DashboardShell>{children}</DashboardShell>;
}
