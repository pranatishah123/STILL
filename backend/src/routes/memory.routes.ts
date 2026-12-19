import { Router } from "express";
import { extractMemoryController } from "../controllers/memory.controller";

const router = Router();

router.post("/extract", extractMemoryController);

export default router;
