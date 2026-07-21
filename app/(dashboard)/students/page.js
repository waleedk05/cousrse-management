import { CoreManagementService } from "@/db/services/core-management-service";
import { StudentsModule } from "@/components/students/students-module";

const service = new CoreManagementService();

export default async function StudentsPage({ searchParams }) {
  const params = await searchParams;
  const query = {
    search: params?.search || "",
    status: params?.status || "all",
    page: Number(params?.page || 1),
    pageSize: Number(params?.pageSize || 10),
    sortBy: params?.sortBy || "createdAt",
    sortDir: params?.sortDir || "desc",
    studentId: params?.studentId || "",
  };

  const [data, profile] = await Promise.all([
    service.getStudentsList(query),
    query.studentId
      ? service.getStudentProfile(query.studentId)
      : Promise.resolve({
          student: null,
          attendanceHistory: [],
          attendancePercentage: 0,
          sessionsAttended: 0,
        }),
  ]);

  return <StudentsModule data={data} profile={profile} query={query} />;
}
