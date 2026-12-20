import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
export function validateBody(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({ success: false, error: "INVALID_INPUT", details: result.error.flatten() });
      return;
    }
    req.body = result.data;
    next();
  };
}
