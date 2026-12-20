import { z } from "zod";
import { MAX_MEMORY_LENGTH } from "../config/constants";

export const extractMemorySchema = z.object({
  text: z.string()
    .trim()
    .min(10, "Please provide a little more detail.")
    .max(MAX_MEMORY_LENGTH, "Memory is too long.")
});

export type ExtractMemoryInput = z.infer<typeof extractMemorySchema>;

export const extractImageSchema = z.object({
  imageBase64: z.string()
    .min(100)
    .max(3_500_000),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp"])
});

export type ExtractImageInput = z.infer<typeof extractImageSchema>;
