import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import passesRouter from "./passes";
import busRoutesRouter from "./busRoutes";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(passesRouter);
router.use(busRoutesRouter);
router.use(adminRouter);

export default router;
