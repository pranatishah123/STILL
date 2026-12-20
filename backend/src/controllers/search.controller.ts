import { Request,Response } from "express";
import { searchSavedMemories,answerFromMemories } from "../services/search.service";
const userId=(req:Request)=>(req as Request & {user?:{id:string}}).user?.id;
export async function searchController(req:Request,res:Response):Promise<void> {
  const id=userId(req); const q=String(req.query.q??"").trim();
  if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}
  if(!q){res.status(400).json({success:false,error:"INVALID_INPUT"});return;}
  try{res.json({success:true,data:await searchSavedMemories(id,q)});}catch{res.status(502).json({success:false,error:"SEARCH_FAILED"});}
}
export async function answerController(req:Request,res:Response):Promise<void> {
  const id=userId(req); const question=String(req.body?.question??"").trim();
  if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}
  if(!question||question.length>4000){res.status(400).json({success:false,error:"INVALID_INPUT"});return;}
  try{res.json({success:true,data:await answerFromMemories(id,question)});}catch{res.status(502).json({success:false,error:"ANSWER_FAILED"});}
}
