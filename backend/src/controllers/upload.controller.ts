import {Request,Response} from "express";
import {createUpload} from "../services/upload.service";
export async function createUploadController(req:Request,res:Response):Promise<void>{
  const id=(req as Request & {user?:{id:string}}).user?.id;
  if(!id){res.status(401).json({success:false,error:"UNAUTHENTICATED"});return;}
  const {contentType,fileName,memoryId}=req.body??{};
  if(typeof contentType!=="string"||typeof fileName!=="string"||fileName.length>200){res.status(400).json({success:false,error:"INVALID_INPUT"});return;}
  try{res.status(201).json({success:true,data:await createUpload(id,{contentType,fileName,memoryId:typeof memoryId==="string"?memoryId:null})});}
  catch(e){res.status(400).json({success:false,error:"UPLOAD_URL_FAILED",message:e instanceof Error?e.message:""});}
}
