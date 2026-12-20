import {
  invokeImageExtraction,
  invokeMemoryExtraction
} from "../ai/bedrock.client";
import { parseMemoryExtraction } from "../ai/parsers/ai-response.parser";
import type { ExtractImageInput } from "../schemas/memory.schema";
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

export async function extractMemoryFromImage(
  imageBase64: string,
  mediaType: ExtractImageInput["mediaType"]
): Promise<MemoryExtraction> {
  const rawResponse = await invokeImageExtraction(imageBase64, mediaType);

  const extraction = parseMemoryExtraction(rawResponse);

  return {
    ...extraction,
    requiresReview: true
  };
}
