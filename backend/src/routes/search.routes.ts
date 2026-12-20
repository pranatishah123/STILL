import {Router} from "express";
import {requireAuth} from "../middleware/auth.middleware";
import {searchController,answerController} from "../controllers/search.controller";
const router=Router();
router.use(requireAuth);
router.get("/",searchController);
router.post("/answer",answerController);
export default router;
