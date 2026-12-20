
import {
  SecretsManagerClient,
  GetSecretValueCommand
} from "@aws-sdk/client-secrets-manager";

import { Pool } from "pg";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { env } from "../config/env";

interface RdsSecret {
  username: string;
  password: string;
  host: string;
  port: number;
}

let poolPromise: Promise<Pool> | undefined;

async function createPool(): Promise<Pool> {
  if (!env.RDS_SECRET_ARN) {
    throw new Error("RDS_SECRET_ARN is not configured.");
  }

  const secretsClient = new SecretsManagerClient({
    region: env.RDS_REGION
  });

  const response = await secretsClient.send(
    new GetSecretValueCommand({
      SecretId: env.RDS_SECRET_ARN
    })
  );

  if (!response.SecretString) {
    throw new Error("RDS secret has no SecretString.");
  }

  const secret = JSON.parse(response.SecretString) as RdsSecret;

  if (
    !secret.username ||
    !secret.password ||
    !secret.host ||
    !secret.port
  ) {
    throw new Error("RDS secret is missing required connection fields.");
  }

  const ca = readFileSync(
    resolve(process.cwd(), "certs", "global-bundle.pem"),
    "utf8"
  );

  const pool = new Pool({
    host: secret.host,
    port: secret.port,
    database: env.RDS_DATABASE,
    user: secret.username,
    password: secret.password,
    max: env.RDS_MAX_POOL_SIZE,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    ssl: {
      ca,
      rejectUnauthorized: true
    }
  });

  pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error.message);
  });

  return pool;
}

export async function getPostgresPool(): Promise<Pool> {
  if (!poolPromise) {
    poolPromise = createPool().catch((error) => {
      poolPromise = undefined;
      throw error;
    });
  }

  return poolPromise;
}

export async function closePostgresPool(): Promise<void> {
  if (poolPromise) {
    const pool = await poolPromise;
    await pool.end();
    poolPromise = undefined;
  }
}
