import { Router } from "express";
import type { IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, employeeSkillsTable, skillsTable } from "@workspace/db";
import {
  GetEmployeeSkillsParams,
  UpsertEmployeeSkillParams,
  UpsertEmployeeSkillBody,
  GetEmployeeSkillsResponse,
  UpsertEmployeeSkillResponse,
} from "@workspace/api-zod";
import { serializeRows, serializeRow } from "../lib/serialize";

const router: IRouter = Router();

router.get("/employee-skills/:employeeId", async (req, res): Promise<void> => {
  const params = GetEmployeeSkillsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const results = await db
    .select({
      id: employeeSkillsTable.id,
      employeeId: employeeSkillsTable.employeeId,
      skillId: employeeSkillsTable.skillId,
      skillName: skillsTable.name,
      category: skillsTable.category,
      currentLevel: employeeSkillsTable.currentLevel,
      targetLevel: employeeSkillsTable.targetLevel,
      updatedAt: employeeSkillsTable.updatedAt,
    })
    .from(employeeSkillsTable)
    .innerJoin(skillsTable, eq(employeeSkillsTable.skillId, skillsTable.id))
    .where(eq(employeeSkillsTable.employeeId, params.data.employeeId));
  res.json(GetEmployeeSkillsResponse.parse(serializeRows(results)));
});

router.post("/employee-skills/:employeeId", async (req, res): Promise<void> => {
  const params = UpsertEmployeeSkillParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpsertEmployeeSkillBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select()
    .from(employeeSkillsTable)
    .where(
      and(
        eq(employeeSkillsTable.employeeId, params.data.employeeId),
        eq(employeeSkillsTable.skillId, parsed.data.skillId)
      )
    );

  let employeeSkill;
  if (existing.length > 0) {
    const [updated] = await db
      .update(employeeSkillsTable)
      .set({ currentLevel: parsed.data.currentLevel, targetLevel: parsed.data.targetLevel })
      .where(
        and(
          eq(employeeSkillsTable.employeeId, params.data.employeeId),
          eq(employeeSkillsTable.skillId, parsed.data.skillId)
        )
      )
      .returning();
    employeeSkill = updated;
  } else {
    const [inserted] = await db
      .insert(employeeSkillsTable)
      .values({
        employeeId: params.data.employeeId,
        skillId: parsed.data.skillId,
        currentLevel: parsed.data.currentLevel,
        targetLevel: parsed.data.targetLevel,
      })
      .returning();
    employeeSkill = inserted;
  }

  const [skill] = await db.select().from(skillsTable).where(eq(skillsTable.id, employeeSkill.skillId));
  const enriched = {
    ...employeeSkill,
    skillName: skill?.name ?? "",
    category: skill?.category ?? "",
  };
  res.json(UpsertEmployeeSkillResponse.parse(serializeRow(enriched)));
});

export default router;
