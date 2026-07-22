import { text, integer, index, sqliteTable } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const attendance = sqliteTable(
  "attendance",
  {
    id: text("id").primaryKey(),
    rollNumber: integer("roll_number").notNull(), // 1-30, direct reference to student roll number
    date: text("date").notNull(), // YYYY-MM-DD
    sessionType: text("session_type").notNull(), // "Morning" (Regular) or "Afternoon" (AI)
    slotNumber: integer("slot_number").notNull(), // Which slot within session
    status: text("status").notNull().default("Unmarked"), // "Present", "Absent", "Unmarked"
    markedAt: text("marked_at"), // When attendance was marked
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    dateRollIdx: index("attendance_date_roll_idx").on(table.date, table.rollNumber),
  }),
);
