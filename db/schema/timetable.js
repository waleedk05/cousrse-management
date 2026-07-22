import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const timetable = sqliteTable("timetable", {
  id: text("id").primaryKey(),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Monday, 1=Tuesday, ..., 4=Friday
  slotNumber: integer("slot_number").notNull(), // 1=Assembly, 2=Period1, 3=Period2, etc.
  slotType: text("slot_type").notNull(), // "Assembly", "Regular", "Break", "AI", "Review"
  startTime: text("start_time").notNull(), // "07:00"
  endTime: text("end_time").notNull(), // "07:15"
  subjectCode: text("subject_code"), // NULL for Assembly/Break/Review
  periodName: text("period_name"), // "Period 1", "AI Session 1", "Break", etc.
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
