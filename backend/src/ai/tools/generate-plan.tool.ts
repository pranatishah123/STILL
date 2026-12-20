import { ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { bedrockClient } from "../../config/aws";
import { env } from "../../config/env";
import { generatePlanPrompt } from "../prompts/generate-plan.prompt";
import { z } from "zod";
const planSchema = z.object({
  title: z.string(), steps: z.array(z.object({ title:z.string(), description:z.string().optional().default(""), dueOffsetDays:z.number().int().nonnegative().nullable().optional(), source:z.string().optional().default("") })),
  checklist: z.array(z.object({ title:z.string(), source:z.string().optional().default("") })),
  uncertainties: z.array(z.string()), requiresReview: z.boolean()
});
export async function generatePlan(context: string) {
  if (!env.BEDROCK_MODEL_ID) throw new Error("BEDROCK_MODEL_ID is not configured.");
  const response = await bedrockClient.send(new ConverseCommand({
    modelId: env.BEDROCK_MODEL_ID,
    messages: [{ role:"user",content:[{text:generatePlanPrompt(context)}]}],
    inferenceConfig:{maxTokens:2000,temperature:0.2}
  }));
  const raw=response.output?.message?.content?.flatMap(x=>x.text?[x.text]:[]).join("\n")??"";
  const cleaned=raw.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"");
  let parsed:unknown;
  try { parsed=JSON.parse(cleaned); } catch { throw new Error("AI returned invalid plan JSON."); }
  const result=planSchema.safeParse(parsed);
  if(!result.success) throw new Error("AI plan did not match the required structure.");
  return {...result.data,requiresReview:true as const};
}
