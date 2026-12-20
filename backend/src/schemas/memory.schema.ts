import { z } from "zod";
import { MAX_MEMORY_LENGTH } from "../config/constants";

export const extractMemorySchema = z.object({
  text: z.string()
    .trim()
    .min(10, "Please provide a little more detail.")
    .max(MAX_MEMORY_LENGTH, "Memory is too long.")
});

export type ExtractMemoryInput = z.infer<typeof extractMemorySchema>;
