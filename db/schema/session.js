import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
import { course } from "@/db/schema/course";
import { schedules } from "@/db/schema/schedule";
import { instructors } from "@/db/schema/instructor";

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id")
      .notNull()
      .references(() => course.id, { onDelete: "cascade" }),
    scheduleId: text("schedule_id").references(() => schedules.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    description: text("description"),
    instructorId: text("instructor_id").references(() => instructors.id, {
      onDelete: "set null",
    }),
    startTime: text("start_time").notNull(),
    endTime: text("end_time").notNull(),
    duration: integer("duration").notNull().default(0),
    status: text("status").notNull().default("Planned"),
    learningObjectives: text("learning_objectives"),
    materials: text("materials"),
    notes: text("notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    startTimeIdx: index("sessions_start_time_idx").on(table.startTime),
  }),
);
