import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
import { students } from "@/db/schema/student";
import { sessions } from "@/db/schema/session";

export const attendance = sqliteTable(
  "attendance",
  {
    id: text("id").primaryKey(),
    studentId: text("student_id")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("Present"),
    remarks: text("remarks"),
    markedAt: text("marked_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    studentIdx: index("attendance_student_idx").on(table.studentId),
    sessionIdx: index("attendance_session_idx").on(table.sessionId),
  }),
);
