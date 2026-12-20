import { z } from "zod";

export const memoryExtractionSchema = z.object({
  title: z.string(),
  tradition: z.string(),
  occasion: z.string().nullable(),
  person: z.array(z.string()),
  details: z.array(
    z.object({
      text: z.string(),
      source: z.string()
    })
  ),
  uncertainties: z.array(z.string()),
  requiresReview: z.boolean()
});

export type ValidatedMemoryExtraction =
  z.infer<typeof memoryExtractionSchema>;
