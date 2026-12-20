import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(4000),
  FRONTEND_URL: z.string().default("http://localhost:5173"),

  // Bedrock. AWS_REGION is optional because Lambda sets it itself.
  AWS_REGION: z.string().optional(),
  BEDROCK_MODEL_ID: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.string().min(1).optional()
  ),

  // RDS configuration (from the backend branch)
  RDS_REGION: z.string().default("ap-southeast-2"),
  RDS_SECRET_ARN: z.string().optional(),
  RDS_DATABASE: z.string().default("still"),
  RDS_MAX_POOL_SIZE: z.coerce.number().int().min(1).max(20).default(5)
});

export const env = schema.parse(process.env);