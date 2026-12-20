import type { ExtractedMemory } from '../types/memory'
import { USE_MOCK } from '../config'
import { apiPost } from './api'
import { normalizeExtraction } from './normalizeExtraction'

// The ONLY place the extraction API is called.
// Mock mode: VITE_USE_MOCK=true. Real mode: POST /memories/extract (API Gateway -> Lambda -> Bedrock).
export async function extractMemory(text: string): Promise<ExtractedMemory> {
  if (USE_MOCK) {
    await new Promise((resolve) => window.setTimeout(resolve, 1200))
    return {
      tradition: 'Making a special Christmas cake',
      occasion: 'Christmas',
      associated_person: 'mother',
      known_details: [
        { text: 'She soaked the fruits beforehand', source: 'from_memory' },
        { text: 'She added orange zest', source: 'from_memory' },
      ],
      missing_details: [
        { text: 'ingredient quantities', source: 'unknown' },
        { text: 'decoration details', source: 'unknown' },
      ],
    }
  }

  const raw = await apiPost<unknown>('/memories/extract', { text })
  return normalizeExtraction(raw)
}