import { env } from "../config/env";
import { NextFunction, Request, Response } from "express";

/**
 * Development identity only. Never treats a client-provided identity as
 * authentication in production. Configure a real JWT/OIDC verifier before
 * exposing production routes.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (env.NODE_ENV === "production") {
    res.status(503).json({ success: false, error: "AUTH_PROVIDER_NOT_CONFIGURED" });
    return;
  }
  const id = req.header("x-still-user-id") || "00000000-0000-4000-8000-000000000001";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    res.status(400).json({ success: false, error: "INVALID_DEVELOPMENT_USER_ID" });
    return;
  }
  (req as Request & { user?: { id: string } }).user = { id };
  next();
}
