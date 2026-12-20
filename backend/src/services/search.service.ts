import { env } from "../config/env";
import { searchMemories } from "../ai/tools/search-memories.tool";
import { answerMemoryPrompt } from "../ai/prompts/answer-memory.prompt";
import { ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { bedrockClient } from "../config/aws";
export async function searchSavedMemories(userId:string,query:string) {
  return searchMemories(userId,query);
}
export async function answerFromMemories(userId:string,question:string) {
  const memories=await searchMemories(userId,question,50);
  if(!env.BEDROCK_MODEL_ID) throw new Error("BEDROCK_MODEL_ID is not configured.");
  const context=memories.map((m:Record<string,unknown>)=>({id:m.id,title:m.title,content:m.content,summary:m.summary}));
  const response=await bedrockClient.send(new ConverseCommand({modelId:env.BEDROCK_MODEL_ID,
    messages:[{role:"user",content:[{text:answerMemoryPrompt(question,JSON.stringify(context))}]}],
    inferenceConfig:{maxTokens:1200,temperature:0.1}}));
  const answer=response.output?.message?.content?.flatMap(x=>x.text?[x.text]:[]).join("\n")??"";
  if(!answer) throw new Error("Bedrock returned an empty response.");
  return {answer,matchedMemoryIds:memories.map((m:Record<string,unknown>)=>m.id),requiresReview:true};
}
