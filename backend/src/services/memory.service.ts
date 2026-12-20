import { invokeMemoryExtraction } from "../ai/bedrock.client";
import { parseMemoryExtraction } from "../ai/parsers/ai-response.parser";
import { MemoryExtraction } from "../types/memory.types";

export async function extractMemory(
  memory: string
): Promise<MemoryExtraction> {

  const rawResponse = await invokeMemoryExtraction(memory);

  const extraction = parseMemoryExtraction(rawResponse);

  return {
    ...extraction,
    requiresReview: true
  };
}
