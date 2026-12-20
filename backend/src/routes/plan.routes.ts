import {Router} from "express";
import {requireAuth} from "../middleware/auth.middleware";
import {generatePlanController,savePlanController,listPlansController} from "../controllers/plan.controller";
const router=Router(); router.use(requireAuth);
router.post("/generate",generatePlanController);
router.post("/",savePlanController);
router.get("/",listPlansController);
export default router;
