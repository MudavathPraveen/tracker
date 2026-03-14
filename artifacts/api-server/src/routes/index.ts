import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import animeRouter from "./anime";
import adminRouter from "./admin";
import donationsRouter from "./donations";
import feedbackRouter from "./feedback";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/anime", animeRouter);
router.use("/admin", adminRouter);
router.use("/donations", donationsRouter);
router.use("/feedback", feedbackRouter);
router.use("/settings", settingsRouter);

export default router;
