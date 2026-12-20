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

const quantityPattern = /\b(?:\d+(?:\.\d+)?|\d+\s*\/\s*\d+)\s*(?:c\.|cups?|tbsps?|tsps?|kg|g|ml|oz|lbs?)(?![a-z])/i
const temperaturePattern = /\b\d+(?:\.\d+)?\s*(?:°(?:\s*[CF])?|degrees?)(?![a-z])/i
const durationPattern = /\b\d+(?:\.\d+)?\s*(?:mins?|minutes?|hours?|hrs?)\b/i
const numberUnitPhrasePattern = /\b(?:(?:\d+\s+)?\d+\s*\/\s*\d+|\d+(?:\.\d+)?)(?:\s*[-–]\s*(?:(?:\d+\s+)?\d+\s*\/\s*\d+|\d+(?:\.\d+)?))?\s*(?:°\s*[CF]?|degrees?|mins?|minutes?|hours?|hrs?|c\.|cups?|tbsps?|tsps?|kg|g|ml|oz|lbs?)(?![a-z])/gi

function normalizeEvidenceText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/\s*([/–-])\s*/g, '$1')
    .replace(/\s*°\s*/g, '°')
    .trim()
}

function findNumberUnitMatches(text: string): RegExpExecArray[] {
  const pattern = new RegExp(numberUnitPhrasePattern.source, 'gi')
  const matches: RegExpExecArray[] = []
  let match = pattern.exec(text)
  while (match) {
    matches.push(match)
    match = pattern.exec(text)
  }
  return matches
}

export function normalizeExtraction(raw: unknown, sourceText?: string): ExtractedMemory {
  // This normalizer must never add content the user did not write.
  const payload = isRecord(raw) && 'data' in raw ? raw.data : raw
  if (!isRecord(payload)) {
    throw new ApiError("We couldn't find enough in that memory. Try adding a few more words.")
  }

  const tradition = optionalText(payload.tradition) ?? optionalText(payload.title) ?? ''
  const occasion = optionalText(payload.occasion)
  const associatedPerson = optionalText(payload.associated_person ?? payload.person)
  const seen = new Set<string>()
  const knownDetails = normalizeDetails(payload.known_details ?? payload.details, true, seen)
  const normalizedMissingDetails = normalizeDetails(payload.missing_details ?? payload.uncertainties, false, seen)
  const normalizedSourceText = sourceText === undefined ? '' : normalizeEvidenceText(sourceText)
  const recoveredDetails: Detail[] = []
  const missingDetails: Detail[] = []

  for (const detail of normalizedMissingDetails) {
    if (!/\d/.test(detail.text)) {
      missingDetails.push(detail)
      continue
    }

    const matches = findNumberUnitMatches(detail.text)
    const coveredDigits = new Array<boolean>(detail.text.length).fill(false)
    for (const match of matches) {
      for (let index = match.index ?? 0; index < (match.index ?? 0) + match[0].length; index += 1) {
        coveredDigits[index] = true
      }
    }

    let everyDigitHasUnit = true
    for (let index = 0; index < detail.text.length; index += 1) {
      if (/\d/.test(detail.text[index]) && !coveredDigits[index]) {
        everyDigitHasUnit = false
        break
      }
    }
    const everyPhraseAppearsInSource = matches.every((match) =>
      normalizedSourceText.includes(normalizeEvidenceText(match[0])),
    )

    if (
      normalizedSourceText
      && matches.length > 0
      && everyDigitHasUnit
      && everyPhraseAppearsInSource
    ) {
      recoveredDetails.push({ text: detail.text, source: 'from_memory' })
    }
  }

  const allKnownDetails = [...knownDetails, ...recoveredDetails]
  const hasQuantity = allKnownDetails.some(({ text }) => quantityPattern.test(text))
  const hasTemperature = allKnownDetails.some(({ text }) => temperaturePattern.test(text))
  const hasDuration = allKnownDetails.some(({ text }) => durationPattern.test(text))
  const safeMissingDetails = missingDetails.filter(({ text }) =>
    !(hasQuantity && /quantit|amount|measure/i.test(text))
    && !(hasTemperature && /temperature|oven/i.test(text))
    && !(hasDuration && /time|duration|how long/i.test(text)),
  )

  if (allKnownDetails.length === 0 && safeMissingDetails.length === 0) {
    throw new ApiError("We couldn't find enough in that memory. Try adding a few more words.")
  }

  return {
    tradition,
    occasion,
    associated_person: associatedPerson,
    known_details: allKnownDetails,
    missing_details: safeMissingDetails,
  }
}
