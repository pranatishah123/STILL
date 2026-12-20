import { randomUUID } from "node:crypto";
import { createPresignedUpload } from "../storage/presigned-url";
import { getPostgresPool } from "../database/postgres.client";
import { ensureDatabaseSchema } from "../database/table-config";
export async function createUpload(userId:string,input:{contentType:string;fileName:string;memoryId?:string|null}) {
  const allowed=/^(image\/(jpeg|png|webp)|audio\/(mpeg|mp4|wav|webm)|application\/pdf)$/i;
  if(!allowed.test(input.contentType)) throw new Error("Unsupported media content type.");
  const safeName=input.fileName.replace(/[^A-Za-z0-9._-]/g,"_").slice(0,120);
  const key=`users/${userId}/${randomUUID()}-${safeName}`;
  const upload=await createPresignedUpload(key,input.contentType);
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  await db.query("INSERT INTO memory_media(id,user_id,memory_id,object_key,media_type,content_type,original_name) VALUES($1,$2,$3,$4,$5,$6,$7)",
    [randomUUID(),userId,input.memoryId??null,key,input.contentType.startsWith("image/")?"image":input.contentType.startsWith("audio/")?"audio":"document",input.contentType,safeName]);
  return {key,uploadUrl:upload};
}
