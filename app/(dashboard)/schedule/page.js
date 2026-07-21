import { ScheduleModule } from "@/components/schedule/schedule-module";
import { CoreManagementService } from "@/db/services/core-management-service";

const service = new CoreManagementService();

export default async function SchedulePage({ searchParams }) {
  const params = await searchParams;
  const query = {
    view: params?.view || "weekly",
    date: params?.date || new Date().toISOString().slice(0, 10),
  };

  const [items, courseIdFallback] = await Promise.all([
    service.getScheduleItems(query),
    service.getAnyCourseId(),
  ]);

  return (
    <ScheduleModule items={items} query={query} courseIdFallback={courseIdFallback} />
  );
}
