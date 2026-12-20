import { randomUUID } from "node:crypto";
import { NextFunction, Request, Response } from "express";
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const supplied = req.header("x-request-id");
  const id = supplied && /^[A-Za-z0-9._-]{1,100}$/.test(supplied) ? supplied : randomUUID();
  res.locals.requestId = id;
  res.setHeader("x-request-id", id);
  next();
}
