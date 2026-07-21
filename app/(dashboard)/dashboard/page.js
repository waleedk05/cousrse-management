import { DashboardService } from "@/db/services/dashboard-service";
import { DashboardCommandCenter } from "@/components/dashboard/dashboard-command-center";

const dashboardService = new DashboardService();

export const dynamic = "force-dynamic";

export default async function DashboardCommandCenterPage() {
  const data = await dashboardService.getCommandCenterData();
  return <DashboardCommandCenter data={data} />;
}
