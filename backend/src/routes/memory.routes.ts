import { Router } from "express";
import {
  extractImageController,
  extractMemoryController
} from "../controllers/memory.controller";

const router = Router();

router.post("/extract", extractMemoryController);
router.post("/extract-image", extractImageController);

export default router;
