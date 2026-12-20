import { NextFunction, Request, Response } from "express";
import { AppError, asErrorMessage } from "../utils/errors";
export function errorMiddleware(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const status = error instanceof AppError ? error.statusCode : 500;
  const code = error instanceof AppError ? error.code : "INTERNAL_ERROR";
  if (status >= 500) console.error("Request failed:", asErrorMessage(error));
  res.status(status).json({ success: false, error: code,
    message: status >= 500 ? "An unexpected error occurred." : asErrorMessage(error),
    requestId: res.locals.requestId });
}
