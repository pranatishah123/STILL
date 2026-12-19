import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.json({
    success: true,
    service: "still-backend",
    status: "running",
    timestamp: new Date().toISOString()
  });
});

export default router;
