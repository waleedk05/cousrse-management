import { text, integer, sqliteTable, index } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const students = sqliteTable(
  "students",
  {
    id: text("id").primaryKey(),
    rollNumber: integer("roll_number").notNull().unique(), // 1-30
    fullName: text("full_name").notNull(),
    status: text("status").notNull().default("Active"), // Active, Inactive
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    rollNumberIdx: index("students_roll_number_idx").on(table.rollNumber),
  }),
);
