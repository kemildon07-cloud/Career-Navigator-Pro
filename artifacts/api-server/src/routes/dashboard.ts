import { Router } from "express";
import type { IRouter } from "express";
import { eq, count, avg } from "drizzle-orm";
import { db, employeesTable, skillsTable, trainingProgramsTable, trainingEnrollmentsTable, careerPathsTable, employeeSkillsTable } from "@workspace/db";
import {
  GetEmployeeDashboardParams,
  GetDashboardSummaryResponse,
  GetEmployeeDashboardResponse,
} from "@workspace/api-zod";
import { serializeRow } from "../lib/serialize";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [empCount] = await db.select({ count: count() }).from(employeesTable);
  const [skillCount] = await db.select({ count: count() }).from(skillsTable);
  const [trainingCount] = await db.select({ count: count() }).from(trainingProgramsTable);
  const [careerPathCount] = await db.select({ count: count() }).from(careerPathsTable);
  const [avgPerf] = await db.select({ avg: avg(employeesTable.performanceScore) }).from(employeesTable);

  const [totalEnrollments] = await db.select({ count: count() }).from(trainingEnrollmentsTable);
  const [completedEnrollments] = await db
    .select({ count: count() })
    .from(trainingEnrollmentsTable)
    .where(eq(trainingEnrollmentsTable.status, "completed"));

  const completionRate = Number(totalEnrollments.count) > 0
    ? (Number(completedEnrollments.count) / Number(totalEnrollments.count)) * 100
    : 0;

  const allSkills = await db.select().from(skillsTable);
  const categoryCounts: Record<string, number> = {};
  for (const skill of allSkills) {
    categoryCounts[skill.category] = (categoryCounts[skill.category] ?? 0) + 1;
  }
  const topSkillCategories = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const allEmployees = await db.select().from(employeesTable);
  const deptCounts: Record<string, number> = {};
  for (const emp of allEmployees) {
    deptCounts[emp.department] = (deptCounts[emp.department] ?? 0) + 1;
  }
  const departmentBreakdown = Object.entries(deptCounts)
    .map(([department, count]) => ({ department, count }))
    .sort((a, b) => b.count - a.count);

  res.json(GetDashboardSummaryResponse.parse({
    totalEmployees: Number(empCount.count),
    totalSkills: Number(skillCount.count),
    totalTrainingPrograms: Number(trainingCount.count),
    totalCareerPaths: Number(careerPathCount.count),
    averagePerformanceScore: Number(avgPerf.avg ?? 0),
    trainingCompletionRate: completionRate,
    topSkillCategories,
    departmentBreakdown,
  }));
});

router.get("/dashboard/employee/:employeeId", async (req, res): Promise<void> => {
  const params = GetEmployeeDashboardParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, params.data.employeeId));
  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }

  const empSkills = await db
    .select()
    .from(employeeSkillsTable)
    .where(eq(employeeSkillsTable.employeeId, employee.id));

  const skillCount = empSkills.length;
  const avgSkillLevel = skillCount > 0
    ? empSkills.reduce((acc, s) => acc + s.currentLevel, 0) / skillCount
    : 0;

  const skillGapCount = empSkills.filter(
    (s) => s.targetLevel !== null && s.targetLevel > s.currentLevel
  ).length;

  const enrollments = await db
    .select()
    .from(trainingEnrollmentsTable)
    .where(eq(trainingEnrollmentsTable.employeeId, employee.id));

  const activeTrainings = enrollments.filter((e) => e.status === "in-progress" || e.status === "enrolled").length;
  const completedTrainings = enrollments.filter((e) => e.status === "completed").length;

  const maxSkillLevel = 5;
  const skillReadiness = skillCount > 0 ? (avgSkillLevel / maxSkillLevel) * 100 : 0;
  const gapPenalty = skillCount > 0 ? (skillGapCount / skillCount) * 20 : 0;
  const performanceBonus = employee.performanceScore ? (employee.performanceScore / 5) * 20 : 0;
  const readinessScore = Math.min(100, Math.max(0, skillReadiness - gapPenalty + performanceBonus));

  const recentActivity = [
    ...enrollments.slice(-3).map((e) => ({
      type: "training",
      description: `Enrolled in training program`,
      date: e.enrolledAt.toISOString(),
    })),
    ...empSkills.slice(-2).map((s) => ({
      type: "skill",
      description: `Updated skill assessment`,
      date: s.updatedAt.toISOString(),
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  res.json(GetEmployeeDashboardResponse.parse({
    employee: serializeRow(employee),
    skillCount,
    averageSkillLevel: Math.round(avgSkillLevel * 10) / 10,
    activeTrainings,
    completedTrainings,
    skillGapCount,
    readinessScore: Math.round(readinessScore),
    recentActivity,
  }));
});

export default router;
