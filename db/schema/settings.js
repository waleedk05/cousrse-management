import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const settings = sqliteTable("settings", {
  id: text("id").primaryKey(),
  schoolName: text("school_name"),
  schoolAddress: text("school_address"),
  courseName: text("course_name"),
  logo: text("logo"),
  workingDays: text("working_days").notNull().default("[]"),
  theme: text("theme").notNull().default("system"),
  primaryColor: text("primary_color"),
  defaultSessionLength: integer("default_session_length").notNull().default(60),
  defaultBreakLength: integer("default_break_length").notNull().default(15),
  prayerBreakLength: integer("prayer_break_length").notNull().default(20),
  lunchDuration: integer("lunch_duration").notNull().default(45),
  timezone: text("timezone").notNull().default("UTC"),
  setupCompleted: integer("setup_completed", { mode: "boolean" })
    .notNull()
    .default(false),
  setupCompletedAt: text("setup_completed_at"),
  setupCurrentStep: integer("setup_current_step").notNull().default(1),
  setupDraft: text("setup_draft").notNull().default("{}"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});
