import type { Detail, ExtractedMemory } from '../types/memory'
import { ApiError } from './api'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function optionalText(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text || null
}

function normalizeDetails(value: unknown, isKnown: boolean, seen: Set<string>): Detail[] {
  if (!Array.isArray(value)) return []

  const details: Detail[] = []
  for (const item of value) {
    const textValue = typeof item === 'string'
      ? item
      : isRecord(item) && typeof item.text === 'string'
        ? item.text
        : ''
    const text = textValue.trim()
    if (!text) continue

    const key = text.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)

    const source = isRecord(item) ? item.source : undefined
    details.push({
      text,
      source: isKnown
        ? source === 'ai_suggestion' ? 'ai_suggestion' : 'from_memory'
        : 'unknown',
    })
  }
  return details
}

export function normalizeExtraction(raw: unknown): ExtractedMemory {
  // This normalizer must never add content the user did not write.
  const payload = isRecord(raw) && 'data' in raw ? raw.data : raw
  if (!isRecord(payload)) {
    throw new ApiError("We couldn't find enough in that memory. Try adding a few more words.")
  }

  const tradition = optionalText(payload.tradition)
  const occasion = optionalText(payload.occasion)
  const associatedPerson = optionalText(payload.associated_person ?? payload.person)
  const seen = new Set<string>()
  const knownDetails = normalizeDetails(payload.known_details ?? payload.details, true, seen)
  const missingDetails = normalizeDetails(payload.missing_details ?? payload.uncertainties, false, seen)

  if (!tradition || (knownDetails.length === 0 && missingDetails.length === 0)) {
    throw new ApiError("We couldn't find enough in that memory. Try adding a few more words.")
  }

  return {
    tradition,
    occasion,
    associated_person: associatedPerson,
    known_details: knownDetails,
    missing_details: missingDetails,
  }
}
