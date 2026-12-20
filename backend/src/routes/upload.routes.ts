import {Router} from "express";
import {requireAuth} from "../middleware/auth.middleware";
import {createUploadController} from "../controllers/upload.controller";
const router=Router(); router.use(requireAuth);
router.post("/presign",createUploadController);
export default router;
