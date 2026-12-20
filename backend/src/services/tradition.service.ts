import { extractTradition } from "../ai/tools/extract-tradition.tool";
import * as repo from "../repositories/tradition.repository";
export async function reconstructTradition(memory:string) { return extractTradition(memory); }
export const createTradition = repo.createTradition;
export const listTraditions = repo.listTraditions;
export const getTradition = repo.getTradition;
export const updateTradition = repo.updateTradition;
export const deleteTradition = repo.deleteTradition;
