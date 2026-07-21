import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SetupService } from "@/db/services/setup-service";

export const dynamic = "force-dynamic";

const setupService = new SetupService();

export default async function DashboardLayout({ children }) {
  const setupState = await setupService.getSetupState();

  if (!setupState.isCompleted) {
    redirect("/setup");
  }

  return <DashboardShell>{children}</DashboardShell>;
}
