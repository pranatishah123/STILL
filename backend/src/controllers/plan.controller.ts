import {Request,Response} from "express";
import * as service from "../services/plan.service";
const uid=(r:Request)=>(r as Request & {user?:{id:string}}).user?.id;
export async function generatePlanController(req:Request,res:Response){const id=uid(req);if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}const context=String(req.body?.context??"");if(context.trim().length<5||context.length>12000){res.status(400).json({success:false,error:"INVALID_INPUT"});return;}try{res.json({success:true,data:await service.createPlanDraft(context)});}catch{res.status(502).json({success:false,error:"PLAN_GENERATION_FAILED"});}}
export async function savePlanController(req:Request,res:Response){const id=uid(req);if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}try{res.status(201).json({success:true,data:await service.savePlan(id,req.body)});}catch{res.status(400).json({success:false,error:"PLAN_SAVE_FAILED"});}}
export async function listPlansController(req:Request,res:Response){const id=uid(req);if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}res.json({success:true,data:await service.listPlans(id)});}
