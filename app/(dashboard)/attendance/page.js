import { AttendanceModule } from "@/components/attendance/attendance-module";
import { CoreManagementService } from "@/db/services/core-management-service";

const service = new CoreManagementService();

export default async function AttendancePage({ searchParams }) {
  const params = await searchParams;
  const selectedSessionId = params?.sessionId || "";

  const sessionsData = await service.getSessionsList({
    pageSize: 100,
    page: 1,
    sortBy: "startTime",
    sortDir: "desc",
  });
  const fallbackSessionId = selectedSessionId || sessionsData.rows[0]?.id || "";

  const attendanceData = fallbackSessionId
    ? await service.getSessionAttendance(fallbackSessionId)
    : {
        session: null,
        studentAttendance: [],
        summary: { total: 0, present: 0, absent: 0, attendanceRate: 0 },
      };

  return (
    <AttendanceModule
      sessions={sessionsData.rows}
      selectedSessionId={fallbackSessionId}
      attendanceData={attendanceData}
    />
  );
}
