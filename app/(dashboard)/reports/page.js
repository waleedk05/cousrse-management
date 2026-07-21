import { ReportsModule } from "@/components/reports/reports-module";
import { ImportExportService } from "@/db/services/import-export-service";
import { ReportService } from "@/db/services/report-service";

const reportService = new ReportService();
const importExportService = new ImportExportService();

export default async function ReportsPage({ searchParams }) {
  const params = await searchParams;
  const query = {
    tab: params?.tab || "attendance",
    startDate: params?.startDate || "",
    endDate: params?.endDate || "",
    studentId: params?.studentId || "",
    sessionId: params?.sessionId || "",
    instructorId: params?.instructorId || "",
    status: params?.status || "all",
  };

  const [initialData, initialHistory] = await Promise.all([
    reportService.getReportDashboard(query),
    importExportService.getHistory(20),
  ]);

  return (
    <ReportsModule
      initialData={initialData}
      initialHistory={initialHistory}
      query={query}
    />
  );
}
