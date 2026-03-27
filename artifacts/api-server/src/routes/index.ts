import { Router, type IRouter } from "express";
import healthRouter from "./health";
import medikidRouter from "./medikid";

const router: IRouter = Router();

router.use(healthRouter);
router.use(medikidRouter);

export default router;
