import { randomUUID } from "node:crypto";
import { getPostgresPool } from "../database/postgres.client";
import { ensureDatabaseSchema } from "../database/table-config";
export async function createTradition(userId: string, x: {title:string;description?:string;occasion?:string|null;content?:Record<string,unknown>;sourceMemoryIds?:string[]}) {
  await ensureDatabaseSchema(); const db=await getPostgresPool(); const client=await db.connect();
  try { await client.query("BEGIN");
    const id=randomUUID();
    const r=await client.query("INSERT INTO traditions(id,user_id,title,description,occasion,content,status) VALUES($1,$2,$3,$4,$5,$6,'pending_review') RETURNING *",
      [id,userId,x.title,x.description??"",x.occasion??null,JSON.stringify(x.content??{})]);
    for (const memoryId of x.sourceMemoryIds??[]) {
      const owned=await client.query("SELECT id FROM memories WHERE id=$1 AND user_id=$2",[memoryId,userId]);
      if (!owned.rowCount) throw new Error("A source memory was not found for this user.");
      await client.query("INSERT INTO tradition_sources(tradition_id,memory_id) VALUES($1,$2)",[id,memoryId]);
    }
    await client.query("COMMIT"); return r.rows[0];
  } catch(e) { await client.query("ROLLBACK"); throw e; } finally { client.release(); }
}
export async function listTraditions(userId:string) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("SELECT * FROM traditions WHERE user_id=$1 ORDER BY updated_at DESC",[userId]); return r.rows;
}
export async function getTradition(userId:string,id:string) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("SELECT * FROM traditions WHERE user_id=$1 AND id=$2",[userId,id]); return r.rows[0]??null;
}
export async function updateTradition(userId:string,id:string,x:Record<string,unknown>) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const keys=["title","description","occasion","content","status","uncertainties"];
  const entries=Object.entries(x).filter(([k])=>keys.includes(k));
  if(!entries.length) return getTradition(userId,id);
  const vals:unknown[]=[userId,id]; const sets=entries.map(([k,v],i)=>{ vals.push(["content","uncertainties"].includes(k)?JSON.stringify(v):v); return `${k}=$${i+3}`; });
  const r=await db.query(`UPDATE traditions SET ${sets.join(",")},updated_at=NOW() WHERE user_id=$1 AND id=$2 RETURNING *`,vals); return r.rows[0]??null;
}
export async function deleteTradition(userId:string,id:string) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("DELETE FROM traditions WHERE user_id=$1 AND id=$2",[userId,id]); return (r.rowCount??0)>0;
}
