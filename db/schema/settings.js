import { text, sqliteTable } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const settings = sqliteTable("settings", {
  id: text("id").primaryKey().default("default"),
  schoolName: text("school_name").notNull().default("Grade 8 Pilot School"),
  timezone: text("timezone").notNull().default("Asia/Karachi"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
