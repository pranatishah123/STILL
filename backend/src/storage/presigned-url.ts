import { PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client } from "./s3.client";
function bucket(): string {
  const configured = process.env.S3_BUCKET;
  if(!configured) throw new Error("S3_BUCKET is not configured.");
  return configured;
}
export async function createPresignedUpload(key:string,contentType:string):Promise<string> {
  return getSignedUrl(s3Client,new PutObjectCommand({Bucket:bucket(),Key:key,ContentType:contentType}),{expiresIn:300});
}
export async function createPresignedDownload(key:string):Promise<string> {
  return getSignedUrl(s3Client,new GetObjectCommand({Bucket:bucket(),Key:key}),{expiresIn:300});
}
