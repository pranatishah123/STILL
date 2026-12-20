import { Request, Response } from "express";
import {
  extractImageSchema,
  extractMemorySchema
} from "../schemas/memory.schema";
import {
  extractMemory,
  extractMemoryFromImage
} from "../services/memory.service";

export async function extractMemoryController(
  req: Request,
  res: Response
): Promise<void> {

  const validation = extractMemorySchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      error: "INVALID_INPUT",
      message: "Please check the submitted memory.",
      details: validation.error.flatten()
    });
    return;
  }

  try {
    const result = await extractMemory(validation.data.text);

    res.status(200).json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error("Memory extraction failed:", error);

    const message = error instanceof Error ? error.message : "";

    const isConfigurationError =
      message.includes("BEDROCK_MODEL_ID");

    res.status(isConfigurationError ? 503 : 502).json({
      success: false,
      error: isConfigurationError
        ? "BEDROCK_NOT_CONFIGURED"
        : "EXTRACTION_FAILED",
      message: isConfigurationError
        ? "Bedrock model configuration is missing."
        : "Memory extraction failed. Please try again."
    });
  }
}

export async function extractImageController(
  req: Request,
  res: Response
): Promise<void> {
  const validation = extractImageSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      error: "INVALID_INPUT",
      message: "Please check the submitted image.",
      details: validation.error.flatten()
    });
    return;
  }

  try {
    const result = await extractMemoryFromImage(
      validation.data.imageBase64,
      validation.data.mediaType
    );

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error("Image memory extraction failed.");

    const message = error instanceof Error ? error.message : "";
    const isConfigurationError = message.includes("BEDROCK_MODEL_ID");

    res.status(isConfigurationError ? 503 : 502).json({
      success: false,
      error: isConfigurationError
        ? "BEDROCK_NOT_CONFIGURED"
        : "EXTRACTION_FAILED",
      message: isConfigurationError
        ? "Bedrock model configuration is missing."
        : "Memory extraction failed. Please try again."
    });
  }
}
