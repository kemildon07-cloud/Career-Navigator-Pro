import { Router, type IRouter } from "express";
import healthRouter from "./health";
import employeesRouter from "./employees";
import skillsRouter from "./skills";
import employeeSkillsRouter from "./employee-skills";
import trainingRouter from "./training";
import careerPathsRouter from "./career-paths";
import recommendationsRouter from "./recommendations";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(employeesRouter);
router.use(skillsRouter);
router.use(employeeSkillsRouter);
router.use(trainingRouter);
router.use(careerPathsRouter);
router.use(recommendationsRouter);
router.use(dashboardRouter);

export default router;
