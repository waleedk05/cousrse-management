import { SessionsModule } from "@/components/sessions/sessions-module";
import { CoreManagementService } from "@/db/services/core-management-service";

const service = new CoreManagementService();

export default async function SessionsPage({ searchParams }) {
  const params = await searchParams;
  const query = {
    search: params?.search || "",
    status: params?.status || "all",
    page: Number(params?.page || 1),
    pageSize: Number(params?.pageSize || 10),
    sortBy: params?.sortBy || "startTime",
    sortDir: params?.sortDir || "desc",
  };

  const [data, instructors, courseIdFallback] = await Promise.all([
    service.getSessionsList(query),
    service.getCourseOptions(),
    service.getAnyCourseId(),
  ]);

  return (
    <SessionsModule
      data={data}
      query={query}
      instructors={instructors}
      courseIdFallback={courseIdFallback}
    />
  );
}
