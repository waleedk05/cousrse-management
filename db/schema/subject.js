import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";

export const subjects = sqliteTable("subjects", {
  id: text("id").primaryKey(),
  name: text("name").notNull().unique(), // English, Urdu, Mathematics, Science, Computer, Islamiat, Social Studies, Elective, AI
  type: text("type").notNull(), // "Regular" or "AI"
  code: text("code").notNull().unique(), // ENG, URD, MAT, SCI, CSC, ISL, SOC, ELC, AI
  sortOrder: integer("sort_order").notNull(),
});
