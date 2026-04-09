import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const trainingEnrollmentsTable = pgTable("training_enrollments", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  programId: integer("program_id").notNull(),
  status: text("status").notNull().default("enrolled"),
  progress: integer("progress").notNull().default(0),
  enrolledAt: timestamp("enrolled_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const insertTrainingEnrollmentSchema = createInsertSchema(trainingEnrollmentsTable).omit({ id: true, enrolledAt: true });
export type InsertTrainingEnrollment = z.infer<typeof insertTrainingEnrollmentSchema>;
export type TrainingEnrollment = typeof trainingEnrollmentsTable.$inferSelect;
