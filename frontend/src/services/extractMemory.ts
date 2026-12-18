import type { ExtractedMemory } from '../types/memory'

// Replace this mock extraction boundary with the real API call in a future iteration.
export async function extractMemory(text: string): Promise<ExtractedMemory> {
  void text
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
