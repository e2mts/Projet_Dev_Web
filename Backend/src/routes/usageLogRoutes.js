import { Router } from "express";
import { getUsageLogs, createUsageLog } from "../controllers/usageLogController.js";
import { protect, checkRole } from "../middlewares/auth.js";

const router = Router();

router.use(protect);

router.get("/", getUsageLogs);
router.post("/", checkRole("admin"), createUsageLog);

export default router;
