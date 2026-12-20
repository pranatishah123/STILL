import { ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

import { bedrockClient } from "../config/aws";
import { env } from "../config/env";
import { extractTraditionPrompt } from "./prompts/extract-tradition.prompt";

type ImageMediaType = "image/jpeg" | "image/png" | "image/webp";

export async function invokeMemoryExtraction(memory: string): Promise<string> {
  if (!env.BEDROCK_MODEL_ID) {
    throw new Error("BEDROCK_MODEL_ID is not configured.");
  }

  const command = new ConverseCommand({
    modelId: env.BEDROCK_MODEL_ID,
    messages: [
      {
        role: "user",
        content: [
          {
            text: extractTraditionPrompt(memory)
          }
        ]
      }
    ],
    inferenceConfig: {
      maxTokens: 1500,
      temperature: 0.1
    }
  });

  const response = await bedrockClient.send(command);

  const output = response.output?.message?.content
    ?.filter((item) => item.text)
    .map((item) => item.text)
    .join("\n");

  if (!output) {
    throw new Error("Bedrock returned an empty response.");
  }

  return output;
}

export async function invokeImageExtraction(
  imageBase64: string,
  mediaType: ImageMediaType
): Promise<string> {
  if (!env.BEDROCK_MODEL_ID) {
    throw new Error("BEDROCK_MODEL_ID is not configured.");
  }

  const format = mediaType === "image/jpeg"
    ? "jpeg"
    : mediaType === "image/png"
      ? "png"
      : "webp";

  const command = new ConverseCommand({
    modelId: env.BEDROCK_MODEL_ID,
    messages: [
      {
        role: "user",
        content: [
          {
            image: {
              format,
              source: {
                bytes: Buffer.from(imageBase64, "base64")
              }
            }
          },
          {
            text: extractTraditionPrompt(
              "The memory is in the attached image of a handwritten or printed note. Read it carefully and extract ONLY what is actually written. If it is unreadable or contains no memory or recipe, return an empty details array and put what is unclear in uncertainties. Never guess unreadable words."
            )
          }
        ]
      }
    ],
    inferenceConfig: {
      maxTokens: 1500,
      temperature: 0.1
    }
  });

  const response = await bedrockClient.send(command);

  const output = response.output?.message?.content
    ?.filter((item) => item.text)
    .map((item) => item.text)
    .join("\n");

  if (!output) {
    throw new Error("Bedrock returned an empty response.");
  }

  return output;
}
