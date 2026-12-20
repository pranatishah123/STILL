import { z } from "zod";
export const createTraditionSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(12000).optional().default(""),
  occasion: z.string().max(200).nullable().optional(),
  content: z.record(z.string(), z.unknown()).optional().default({}),
  sourceMemoryIds: z.array(z.string().uuid()).optional().default([])
});
export const updateTraditionSchema = createTraditionSchema.partial().extend({
  status: z.enum(["draft","pending_review","approved","archived"]).optional(),
  uncertainties: z.array(z.string()).optional()
});
