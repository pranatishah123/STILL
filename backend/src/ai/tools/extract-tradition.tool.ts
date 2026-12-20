import { invokeMemoryExtraction } from "../bedrock.client";
import { parseMemoryExtraction } from "../parsers/ai-response.parser";
export async function extractTradition(memory: string) {
  const raw = await invokeMemoryExtraction(memory);
  const parsed = parseMemoryExtraction(raw);
  return { ...parsed, requiresReview: true };
}
