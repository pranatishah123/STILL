import { randomUUID } from "node:crypto";
import { getPostgresPool } from "../database/postgres.client";
import { ensureDatabaseSchema } from "../database/table-config";
export async function createOccasion(userId:string,x:{title:string;description?:string;occursOn?:string|null}) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("INSERT INTO occasions(id,user_id,title,description,occurs_on) VALUES($1,$2,$3,$4,$5) RETURNING *",
    [randomUUID(),userId,x.title,x.description??"",x.occursOn??null]); return r.rows[0];
}
export async function listOccasions(userId:string) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("SELECT * FROM occasions WHERE user_id=$1 ORDER BY occurs_on NULLS LAST",[userId]); return r.rows;
}
