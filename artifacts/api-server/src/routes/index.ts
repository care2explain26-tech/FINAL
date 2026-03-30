import { Router, type IRouter } from "express";
import healthRouter from "./health";
import medikidRouter from "./medikid";
import sessionsRouter from "./sessions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(medikidRouter);
router.use(sessionsRouter);

export default router;
