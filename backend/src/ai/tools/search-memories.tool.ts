import { listMemories } from "../../repositories/memory.repository";
export async function searchMemories(userId:string, query:string, limit=50) {
  const rows=await listMemories(userId,Math.min(Math.max(limit,1),100),0);
  const needle=query.trim().toLocaleLowerCase();
  if(!needle) return rows;
  return rows.filter((row:Record<string,unknown>) =>
    `${row.title??""} ${row.content??""} ${row.summary??""}`.toLocaleLowerCase().includes(needle));
}
