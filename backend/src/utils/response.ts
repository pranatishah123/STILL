import { Response } from "express";
export function sendSuccess<T>(res: Response, data: T, status = 200): void {
  res.status(status).json({ success: true, data, requestId: res.locals.requestId });
}
export function sendFailure(res: Response, status: number, error: string, message?: string): void {
  res.status(status).json({ success: false, error, ...(message ? { message } : {}), requestId: res.locals.requestId });
}
