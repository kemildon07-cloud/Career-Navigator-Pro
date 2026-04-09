import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const employeeSkillsTable = pgTable("employee_skills", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  skillId: integer("skill_id").notNull(),
  currentLevel: integer("current_level").notNull().default(1),
  targetLevel: integer("target_level"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertEmployeeSkillSchema = createInsertSchema(employeeSkillsTable).omit({ id: true, updatedAt: true });
export type InsertEmployeeSkill = z.infer<typeof insertEmployeeSkillSchema>;
export type EmployeeSkill = typeof employeeSkillsTable.$inferSelect;
