import { Router } from "express";
import type { IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, employeesTable, employeeSkillsTable, skillsTable, careerPathsTable, trainingProgramsTable } from "@workspace/db";
import {
  GetRecommendationsParams,
  GetSkillGapsParams,
  GetRecommendationsResponse,
  GetSkillGapsResponse,
} from "@workspace/api-zod";
import { serializeRow, serializeRows } from "../lib/serialize";

const router: IRouter = Router();

router.get("/recommendations/:employeeId", async (req, res): Promise<void> => {
  const params = GetRecommendationsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, params.data.employeeId));
  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }

  const employeeSkillsData = await db
    .select({
      skillId: employeeSkillsTable.skillId,
      skillName: skillsTable.name,
      category: skillsTable.category,
      currentLevel: employeeSkillsTable.currentLevel,
      targetLevel: employeeSkillsTable.targetLevel,
      demandLevel: skillsTable.demandLevel,
    })
    .from(employeeSkillsTable)
    .innerJoin(skillsTable, eq(employeeSkillsTable.skillId, skillsTable.id))
    .where(eq(employeeSkillsTable.employeeId, employee.id));

  const skillGaps = employeeSkillsData
    .filter((s) => s.targetLevel !== null && s.targetLevel > s.currentLevel)
    .map((s) => ({
      skillId: s.skillId,
      skillName: s.skillName,
      category: s.category,
      currentLevel: s.currentLevel,
      requiredLevel: s.targetLevel ?? s.currentLevel,
      gap: (s.targetLevel ?? s.currentLevel) - s.currentLevel,
      demandLevel: s.demandLevel,
    }));

  let careerPaths: typeof careerPathsTable.$inferSelect[] = [];
  if (employee.currentRole) {
    careerPaths = await db
      .select()
      .from(careerPathsTable)
      .where(eq(careerPathsTable.fromRole, employee.currentRole));
  }

  const allPrograms = await db.select().from(trainingProgramsTable);
  const gapSkillIds = new Set(skillGaps.map((g) => g.skillId));
  const recommendedTraining = allPrograms
    .filter((p) => p.skillId !== null && gapSkillIds.has(p.skillId))
    .slice(0, 6)
    .map((p) => ({ ...p, skillName: null }));

  const growthOpportunities: string[] = [];
  if (careerPaths.length > 0) {
    growthOpportunities.push(`Explore the ${careerPaths[0].toRole} career path in ${careerPaths[0].department}`);
  }
  if (skillGaps.filter((g) => g.demandLevel === "high").length > 0) {
    growthOpportunities.push("Focus on high-demand skills to increase market value");
  }
  if (employee.performanceScore && employee.performanceScore >= 4) {
    growthOpportunities.push("Consider mentoring junior team members as part of leadership development");
  }
  growthOpportunities.push("Participate in cross-functional projects to broaden experience");
  if (skillGaps.length > 3) {
    growthOpportunities.push("Enroll in a structured learning path to address multiple skill gaps at once");
  }

  const result = {
    employeeId: employee.id,
    employeeName: employee.name,
    currentRole: employee.currentRole,
    targetRole: employee.targetRole,
    careerPaths: serializeRows(careerPaths),
    recommendedTraining: serializeRows(recommendedTraining),
    skillGaps,
    growthOpportunities,
  };

  res.json(GetRecommendationsResponse.parse(result));
});

router.get("/skill-gaps/:employeeId", async (req, res): Promise<void> => {
  const params = GetSkillGapsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.id, params.data.employeeId));
  if (!employee) {
    res.status(404).json({ error: "Employee not found" });
    return;
  }

  const employeeSkillsData = await db
    .select({
      skillId: employeeSkillsTable.skillId,
      skillName: skillsTable.name,
      category: skillsTable.category,
      currentLevel: employeeSkillsTable.currentLevel,
      targetLevel: employeeSkillsTable.targetLevel,
      demandLevel: skillsTable.demandLevel,
    })
    .from(employeeSkillsTable)
    .innerJoin(skillsTable, eq(employeeSkillsTable.skillId, skillsTable.id))
    .where(eq(employeeSkillsTable.employeeId, params.data.employeeId));

  const gaps = employeeSkillsData
    .filter((s) => s.targetLevel !== null && s.targetLevel > s.currentLevel)
    .map((s) => ({
      skillId: s.skillId,
      skillName: s.skillName,
      category: s.category,
      currentLevel: s.currentLevel,
      requiredLevel: s.targetLevel ?? s.currentLevel,
      gap: (s.targetLevel ?? s.currentLevel) - s.currentLevel,
      demandLevel: s.demandLevel,
    }))
    .sort((a, b) => b.gap - a.gap);

  res.json(GetSkillGapsResponse.parse(gaps));
});

export default router;
