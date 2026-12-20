import { MemoryExtraction } from "../../src/types/memory.types";
export const sampleMemoryText = "Every Sunday, our family gathers for lunch.";
export const sampleMemoryExtraction: MemoryExtraction = {
  title: "Sunday family lunch",
  tradition: "Weekly family lunch",
  occasion: null,
  person: [],
  details: [{ text: "The family gathers every Sunday.", source: "User-provided memory" }],
  uncertainties: ["The location and participants were not specified."],
  requiresReview: true
};
