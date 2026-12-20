interface SearchableMemory {
  tradition: string
  occasion?: string | null
  associated_person?: string | null
  known_details?: ReadonlyArray<{ text: string }>
  missing_details?: ReadonlyArray<{ text: string }>
}

// This function backs the search_memories tool and will later be called through the API.
export function searchMemories<T extends SearchableMemory>(
  query: string,
  memories: readonly T[],
): T[] {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return [...memories]

  return memories.filter((memory) =>
    [
      memory.tradition,
      memory.occasion,
      memory.associated_person,
      ...(memory.known_details ?? []).map((detail) => detail.text),
      ...(memory.missing_details ?? []).map((detail) => detail.text),
    ].some((value) => value?.toLowerCase().includes(normalizedQuery)),
  )
}
