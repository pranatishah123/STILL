import { z } from "zod";
export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(5000).optional().default(""),
  planId: z.string().uuid().nullable().optional(),
  traditionId: z.string().uuid().nullable().optional(),
  occasionId: z.string().uuid().nullable().optional(),
  dueAt: z.string().datetime().nullable().optional(),
  status: z.enum(["todo","in_progress","done","cancelled"]).optional().default("todo")
});
export const updateTaskSchema = createTaskSchema.partial();
export const taskIdSchema = z.object({ id: z.string().uuid() });
