import { env } from "../config/env";
import { S3Client } from "@aws-sdk/client-s3";
export const s3Client = new S3Client({ region: env.AWS_REGION });
