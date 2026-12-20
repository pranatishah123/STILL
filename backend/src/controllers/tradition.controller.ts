import { Request,Response } from "express";
import * as service from "../services/tradition.service";
const uid=(r:Request)=>(r as Request & {user?:{id:string}}).user?.id;
export async function reconstructController(req:Request,res:Response):Promise<void>{
  const text=String(req.body?.text??""); if(!uid(req)){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}
  if(text.trim().length<10){res.status(400).json({success:false,error:"INVALID_INPUT"});return;}
  try{res.json({success:true,data:await service.reconstructTradition(text)});}catch{res.status(502).json({success:false,error:"RECONSTRUCTION_FAILED"});}
}
export async function listTraditionsController(req:Request,res:Response){const id=uid(req);if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}res.json({success:true,data:await service.listTraditions(id)});}
export async function createTraditionController(req:Request,res:Response){const id=uid(req);if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}try{res.status(201).json({success:true,data:await service.createTradition(id,req.body)});}catch(e){res.status(400).json({success:false,error:"TRADITION_CREATE_FAILED",message:e instanceof Error?e.message:""});}}
export async function updateTraditionController(req:Request,res:Response){const id=uid(req);if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}const data=await service.updateTradition(id,String(req.params.id),req.body);if(!data){res.status(404).json({success:false,error:"NOT_FOUND"});return;}res.json({success:true,data});}
export async function deleteTraditionController(req:Request,res:Response){const id=uid(req);if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}const ok=await service.deleteTradition(id,String(req.params.id));res.status(ok?204:404).end();}
