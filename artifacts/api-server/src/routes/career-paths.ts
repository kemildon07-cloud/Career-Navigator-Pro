import { Router } from "express";
import type { IRouter } from "express";
import { db, careerPathsTable } from "@workspace/db";
import {
  CreateCareerPathBody,
  ListCareerPathsResponse,
} from "@workspace/api-zod";
import { serializeRows, serializeRow } from "../lib/serialize";

const router: IRouter = Router();

router.get("/career-paths", async (_req, res): Promise<void> => {
  const paths = await db.select().from(careerPathsTable).orderBy(careerPathsTable.department, careerPathsTable.fromRole);
  res.json(ListCareerPathsResponse.parse(serializeRows(paths)));
});

router.post("/career-paths", async (req, res): Promise<void> => {
  const parsed = CreateCareerPathBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [path] = await db.insert(careerPathsTable).values(parsed.data).returning();
  res.status(201).json(serializeRow(path));
});

export default router;
