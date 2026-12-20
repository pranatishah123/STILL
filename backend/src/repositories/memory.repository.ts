import { randomUUID } from "node:crypto";
import { getPostgresPool } from "../database/postgres.client";
import { ensureDatabaseSchema } from "../database/table-config";
export async function createMemory(userId: string, input: { title: string; content: string; summary?: string | null; extracted?: unknown; sourceReference?: string | null; requiresReview?: boolean }) {
  await ensureDatabaseSchema(); const db = await getPostgresPool();
  const result = await db.query(`INSERT INTO memories(id,user_id,title,content,summary,extracted,source_reference,requires_review)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [randomUUID(),userId,input.title,input.content,input.summary ?? null,JSON.stringify(input.extracted ?? {}),input.sourceReference ?? null,input.requiresReview ?? true]);
  return result.rows[0];
}
export async function listMemories(userId: string, limit = 50, offset = 0) {
  await ensureDatabaseSchema(); const db = await getPostgresPool();
  const result = await db.query("SELECT * FROM memories WHERE user_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3",[userId,limit,offset]);
  return result.rows;
}
export async function getMemory(userId: string, id: string) {
  await ensureDatabaseSchema(); const db = await getPostgresPool();
  const result = await db.query("SELECT * FROM memories WHERE user_id=$1 AND id=$2",[userId,id]);
  return result.rows[0] ?? null;
}
export async function updateMemory(userId: string, id: string, input: Record<string, unknown>) {
  await ensureDatabaseSchema(); const db = await getPostgresPool();
  const allowed = ["title","content","summary","extracted","source_reference","requires_review"];
  const entries = Object.entries(input).filter(([key]) => allowed.includes(key));
  if (!entries.length) return getMemory(userId,id);
  const values: unknown[] = [userId,id]; const sets = entries.map(([key,value],i) => {
    values.push(key === "extracted" ? JSON.stringify(value) : value);
    return `${key}=$${i+3}`;
  });
  const result = await db.query(`UPDATE memories SET ${sets.join(",")},updated_at=NOW() WHERE user_id=$1 AND id=$2 RETURNING *`,values);
  return result.rows[0] ?? null;
}
export async function deleteMemory(userId: string, id: string): Promise<boolean> {
  await ensureDatabaseSchema(); const db = await getPostgresPool();
  const result = await db.query("DELETE FROM memories WHERE user_id=$1 AND id=$2",[userId,id]);
  return (result.rowCount ?? 0) > 0;
}
