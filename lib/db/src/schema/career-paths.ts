import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const careerPathsTable = pgTable("career_paths", {
  id: serial("id").primaryKey(),
  fromRole: text("from_role").notNull(),
  toRole: text("to_role").notNull(),
  department: text("department").notNull(),
  typicalTimelineMonths: integer("typical_timeline_months").notNull().default(12),
  description: text("description"),
  requiredSkills: text("required_skills").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCareerPathSchema = createInsertSchema(careerPathsTable).omit({ id: true, createdAt: true });
export type InsertCareerPath = z.infer<typeof insertCareerPathSchema>;
export type CareerPath = typeof careerPathsTable.$inferSelect;
