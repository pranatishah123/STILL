import { generatePlan } from "../ai/tools/generate-plan.tool";
import { getPostgresPool } from "../database/postgres.client";
import { ensureDatabaseSchema } from "../database/table-config";
import { randomUUID } from "node:crypto";
export async function createPlanDraft(context:string) { return generatePlan(context); }
export async function savePlan(userId:string,input:{title:string;content:unknown;traditionId?:string|null;occasionId?:string|null}) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("INSERT INTO plans(id,user_id,tradition_id,occasion_id,title,content,status) VALUES($1,$2,$3,$4,$5,$6,'pending_review') RETURNING *",
    [randomUUID(),userId,input.traditionId??null,input.occasionId??null,input.title,JSON.stringify(input.content)]);
  return r.rows[0];
}
export async function listPlans(userId:string) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("SELECT * FROM plans WHERE user_id=$1 ORDER BY created_at DESC",[userId]); return r.rows;
}
