import { bedrockClient } from "../src/config/aws";
import { env } from "../src/config/env";
import { getPostgresPool } from "../src/database/postgres.client";

async function main(): Promise<void> {
  console.log("STILL AWS configuration check");
  console.log(`AWS region: ${env.AWS_REGION}`);
  console.log(`Bedrock model configured: ${Boolean(env.BEDROCK_MODEL_ID)}`);
  console.log(`RDS secret configured: ${Boolean(env.RDS_SECRET_ARN)}`);
  void bedrockClient;
  try {
    const pool = await getPostgresPool();
    await pool.query("SELECT 1");
    console.log("PostgreSQL connection: OK");
    await pool.end();
  } catch (error) {
    console.error("PostgreSQL connection unavailable:", error instanceof Error ? error.message : "unknown error");
    process.exitCode = 1;
  }
}
void main();
