import { BedrockRuntimeClient } from "@aws-sdk/client-bedrock-runtime";
import { env } from "./env";

export const bedrockClient = new BedrockRuntimeClient({
  region: env.AWS_REGION
});
