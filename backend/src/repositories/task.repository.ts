import { randomUUID } from "node:crypto";
import { getPostgresPool } from "../database/postgres.client";
import { ensureDatabaseSchema } from "../database/table-config";
export async function createTask(userId:string,x:Record<string,unknown>) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query(`INSERT INTO tasks(id,user_id,plan_id,tradition_id,occasion_id,title,description,due_at,status)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [randomUUID(),userId,x.planId??null,x.traditionId??null,x.occasionId??null,x.title,x.description??"",x.dueAt??null,x.status??"todo"]);
  return r.rows[0];
}
export async function listTasks(userId:string) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("SELECT * FROM tasks WHERE user_id=$1 ORDER BY due_at NULLS LAST,created_at DESC",[userId]); return r.rows;
}
export async function updateTask(userId:string,id:string,x:Record<string,unknown>) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const keys=["planId","traditionId","occasionId","title","description","dueAt","status"];
  const cols:Record<string,string>={planId:"plan_id",traditionId:"tradition_id",occasionId:"occasion_id",title:"title",description:"description",dueAt:"due_at",status:"status"};
  const entries=Object.entries(x).filter(([k])=>keys.includes(k));
  if(!entries.length) return null;
  const vals:unknown[]=[userId,id]; const sets=entries.map(([k,v],i)=>{vals.push(v);return `${cols[k]}=$${i+3}`;});
  const r=await db.query(`UPDATE tasks SET ${sets.join(",")},updated_at=NOW() WHERE user_id=$1 AND id=$2 RETURNING *`,vals); return r.rows[0]??null;
}
export async function deleteTask(userId:string,id:string) {
  await ensureDatabaseSchema(); const db=await getPostgresPool();
  const r=await db.query("DELETE FROM tasks WHERE user_id=$1 AND id=$2",[userId,id]); return (r.rowCount??0)>0;
}
