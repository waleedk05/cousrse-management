import { index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const students = sqliteTable(
  "students",
  {
    id: text("id").primaryKey(),
    rollNumber: text("roll_number").notNull().unique(),
    fullName: text("full_name").notNull(),
    email: text("email"),
    phone: text("phone"),
    parentPhone: text("parent_phone"),
    school: text("school"),
    className: text("class_name"),
    status: text("status").notNull().default("Active"),
    notes: text("notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    rollNumberIdx: index("students_roll_number_idx").on(table.rollNumber),
    fullNameIdx: index("students_full_name_idx").on(table.fullName),
  }),
);
