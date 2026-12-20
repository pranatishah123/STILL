export type DetailSource = 'from_memory' | 'ai_suggestion' | 'unknown'

export interface Detail {
  text: string
  source: DetailSource
}

export interface ExtractedMemory {
  tradition: string
  occasion: string | null
  associated_person: string | null
  known_details: Detail[]
  missing_details: Detail[]
}

export interface SavedMemory extends ExtractedMemory {
  id: string
  createdAt: string
  choice?: 'preserve' | 'continue' | 'adapt'
  adaptNotes?: string
}
