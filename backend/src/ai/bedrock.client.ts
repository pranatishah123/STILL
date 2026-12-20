import { ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

import { bedrockClient } from "../config/aws";
import { env } from "../config/env";
import { extractTraditionPrompt } from "./prompts/extract-tradition.prompt";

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
