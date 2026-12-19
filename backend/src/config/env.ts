import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  FRONTEND_URL: z.string().default("http://localhost:5173"),
  AWS_REGION: z.string().default("ap-south-1"),
  BEDROCK_MODEL_ID: z.preprocess((v) => v === "" ? undefined : v, z.string().min(1).optional())
});

export const env = schema.parse(process.env);

