import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const course = sqliteTable("course", {
  id: text("id").primaryKey(),
  courseName: text("course_name").notNull(),
  description: text("description"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  plannedHours: integer("planned_hours").notNull().default(0),
  completedHours: integer("completed_hours").notNull().default(0),
  status: text("status").notNull().default("Planned"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
