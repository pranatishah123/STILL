export interface MemoryDetail {
  text: string;
  source: string;
}

export interface MemoryExtraction {
  title: string;
  tradition: string;
  occasion: string | null;
  person: string[];
  details: MemoryDetail[];
  uncertainties: string[];
  requiresReview: boolean;
}

export interface ExtractMemoryRequest {
  text: string;
}
