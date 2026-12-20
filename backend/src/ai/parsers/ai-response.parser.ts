import {
  memoryExtractionSchema,
  ValidatedMemoryExtraction
} from "../../schemas/ai.schema";

export function parseMemoryExtraction(
  raw: string
): ValidatedMemoryExtraction {

  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  let parsed: unknown;

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("AI returned invalid JSON.");
  }

  const result = memoryExtractionSchema.safeParse(parsed);

  if (!result.success) {
    throw new Error(
      "AI response did not match the required memory structure."
    );
  }

  return result.data;
}
