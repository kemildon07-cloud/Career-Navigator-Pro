import { Router } from "express";
import type { IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, trainingProgramsTable, trainingEnrollmentsTable, skillsTable } from "@workspace/db";
import {
  CreateTrainingProgramBody,
  GetTrainingProgramParams,
  GetEmployeeTrainingParams,
  EnrollEmployeeInTrainingParams,
  EnrollEmployeeInTrainingBody,
  UpdateTrainingStatusParams,
  UpdateTrainingStatusBody,
  ListTrainingProgramsResponse,
  GetTrainingProgramResponse,
  GetEmployeeTrainingResponse,
  UpdateTrainingStatusResponse,
} from "@workspace/api-zod";
import { serializeRows, serializeRow } from "../lib/serialize";

const router: IRouter = Router();

router.get("/training-programs", async (_req, res): Promise<void> => {
  const programs = await db
    .select({
      id: trainingProgramsTable.id,
      title: trainingProgramsTable.title,
      description: trainingProgramsTable.description,
      skillId: trainingProgramsTable.skillId,
      skillName: skillsTable.name,
      durationHours: trainingProgramsTable.durationHours,
      level: trainingProgramsTable.level,
      provider: trainingProgramsTable.provider,
      format: trainingProgramsTable.format,
      createdAt: trainingProgramsTable.createdAt,
    })
    .from(trainingProgramsTable)
    .leftJoin(skillsTable, eq(trainingProgramsTable.skillId, skillsTable.id))
    .orderBy(trainingProgramsTable.title);
  res.json(ListTrainingProgramsResponse.parse(serializeRows(programs)));
});

router.post("/training-programs", async (req, res): Promise<void> => {
  const parsed = CreateTrainingProgramBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [program] = await db.insert(trainingProgramsTable).values(parsed.data).returning();
  const [skill] = program.skillId
    ? await db.select().from(skillsTable).where(eq(skillsTable.id, program.skillId))
    : [null];
  res.status(201).json(serializeRow({ ...program, skillName: skill?.name ?? null }));
});

router.get("/training-programs/:id", async (req, res): Promise<void> => {
  const params = GetTrainingProgramParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [program] = await db
    .select({
      id: trainingProgramsTable.id,
      title: trainingProgramsTable.title,
      description: trainingProgramsTable.description,
      skillId: trainingProgramsTable.skillId,
      skillName: skillsTable.name,
      durationHours: trainingProgramsTable.durationHours,
      level: trainingProgramsTable.level,
      provider: trainingProgramsTable.provider,
      format: trainingProgramsTable.format,
      createdAt: trainingProgramsTable.createdAt,
    })
    .from(trainingProgramsTable)
    .leftJoin(skillsTable, eq(trainingProgramsTable.skillId, skillsTable.id))
    .where(eq(trainingProgramsTable.id, params.data.id));
  if (!program) {
    res.status(404).json({ error: "Training program not found" });
    return;
  }
  res.json(GetTrainingProgramResponse.parse(serializeRow(program)));
});

router.get("/employee-training/:employeeId", async (req, res): Promise<void> => {
  const params = GetEmployeeTrainingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const enrollments = await db
    .select({
      id: trainingEnrollmentsTable.id,
      employeeId: trainingEnrollmentsTable.employeeId,
      programId: trainingEnrollmentsTable.programId,
      programTitle: trainingProgramsTable.title,
      status: trainingEnrollmentsTable.status,
      progress: trainingEnrollmentsTable.progress,
      enrolledAt: trainingEnrollmentsTable.enrolledAt,
      completedAt: trainingEnrollmentsTable.completedAt,
    })
    .from(trainingEnrollmentsTable)
    .innerJoin(trainingProgramsTable, eq(trainingEnrollmentsTable.programId, trainingProgramsTable.id))
    .where(eq(trainingEnrollmentsTable.employeeId, params.data.employeeId))
    .orderBy(trainingEnrollmentsTable.enrolledAt);
  res.json(GetEmployeeTrainingResponse.parse(serializeRows(enrollments)));
});

router.post("/employee-training/:employeeId", async (req, res): Promise<void> => {
  const params = EnrollEmployeeInTrainingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = EnrollEmployeeInTrainingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [enrollment] = await db
    .insert(trainingEnrollmentsTable)
    .values({ employeeId: params.data.employeeId, programId: parsed.data.programId })
    .returning();
  const [program] = await db.select().from(trainingProgramsTable).where(eq(trainingProgramsTable.id, enrollment.programId));
  res.status(201).json(serializeRow({ ...enrollment, programTitle: program?.title ?? "" }));
});

router.patch("/employee-training/:employeeId/:programId", async (req, res): Promise<void> => {
  const params = UpdateTrainingStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateTrainingStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { status: parsed.data.status };
  if (parsed.data.progress !== undefined) {
    updateData.progress = parsed.data.progress;
  }
  if (parsed.data.status === "completed") {
    updateData.completedAt = new Date();
    updateData.progress = 100;
  }

  const [enrollment] = await db
    .update(trainingEnrollmentsTable)
    .set(updateData)
    .where(
      and(
        eq(trainingEnrollmentsTable.employeeId, params.data.employeeId),
        eq(trainingEnrollmentsTable.programId, params.data.programId)
      )
    )
    .returning();

  if (!enrollment) {
    res.status(404).json({ error: "Enrollment not found" });
    return;
  }

  const [program] = await db.select().from(trainingProgramsTable).where(eq(trainingProgramsTable.id, enrollment.programId));
  res.json(UpdateTrainingStatusResponse.parse(serializeRow({ ...enrollment, programTitle: program?.title ?? "" })));
});

export default router;
