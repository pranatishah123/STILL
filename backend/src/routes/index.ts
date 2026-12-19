import { Router } from "express";
import healthRoutes from "./health.routes";
import memoryRoutes from "./memory.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/memories", memoryRoutes);

export default router;
