export type TraditionStatus = "draft" | "pending_review" | "approved" | "archived";
export interface Tradition {
  id: string; userId: string; title: string; description: string;
  occasion: string | null; content: Record<string, unknown>;
  status: TraditionStatus; uncertainties: string[];
  sourceMemoryIds: string[]; createdAt: string; updatedAt: string;
}
