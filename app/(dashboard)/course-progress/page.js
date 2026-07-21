import { CourseProgressModule } from "@/components/course-progress/course-progress-module";
import { ReportService } from "@/db/services/report-service";

const reportService = new ReportService();

export const dynamic = "force-dynamic";

export default async function CourseProgressPage() {
  const rows = await reportService.getCourseProgressRows();

  return <CourseProgressModule rows={rows} />;
}
