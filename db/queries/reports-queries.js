import { and, between, eq } from "drizzle-orm";
import { attendance } from "@/db/schema/attendance";
import { sessions } from "@/db/schema/session";

export function attendanceBySessionQuery(db, sessionId) {
  return db.select().from(attendance).where(eq(attendance.sessionId, sessionId));
}

export function sessionsByDateRangeQuery(db, startDateTime, endDateTime) {
  return db
    .select()
    .from(sessions)
    .where(and(between(sessions.startTime, startDateTime, endDateTime)));
}
