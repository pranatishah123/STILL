// src/services/extractMemory.ts
// The ONLY place the extraction API is called.
// Real mode: POST {VITE_API_BASE_URL}/memories/extract  (API Gateway -> Lambda -> Bedrock)
// Mock mode: set VITE_USE_MOCK=true, or leave VITE_API_BASE_URL empty.

import type { Detail, DetailSource, ExtractedMemory } from '../types/memory'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '')
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || !API_BASE
const TIMEOUT_MS = 30_000

export class ExtractError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ExtractError'
  }
}

/* ---------- Helpers ---------- */
function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function textOf(item: unknown): string | null {
  if (typeof item === 'string') return asString(item)
  if (item && typeof item === 'object') {
    const o = item as Record<string, unknown>
    return asString(o.text) ?? asString(o.label) ?? asString(o.question) ?? asString(o.detail)
  }
  return null
}

function mapSource(raw: unknown): DetailSource {
  const s = typeof raw === 'string' ? raw.toLowerCase() : ''
  if (s.includes('suggest') || s.includes('infer') || s.startsWith('ai')) return 'ai_suggestion'
  if (s.includes('unknown') || s.includes('unsure') || s.includes('missing')) return 'unknown'
  // The backend only returns details the user actually stated ("User's memory").
  return 'from_memory'
}

function dedupe(items: Detail[]): Detail[] {
  const seen = new Set<string>()
  return items.filter((d) => {
    const key = d.text.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function mapResponse(data: Record<string, unknown>): ExtractedMemory {
  const detailsRaw = Array.isArray(data.details) ? data.details : []
  const known_details: Detail[] = dedupe(
    detailsRaw.flatMap((d): Detail[] => {
      const text = textOf(d)
      if (!text) return []
      const source = d && typeof d === 'object' ? mapSource((d as Record<string, unknown>).source) : 'from_memory'
      // A suggestion from the model is allowed through only with its label.
      return [{ text, source }]
    }),
  )

  const uncertaintiesRaw = Array.isArray(data.uncertainties) ? data.uncertainties : []
  const missing_details: Detail[] = dedupe(
    uncertaintiesRaw.flatMap((u): Detail[] => {
      const text = textOf(u)
      return text ? [{ text, source: 'unknown' }] : []
    }),
  )

  const personRaw = data.person
  const associated_person = Array.isArray(personRaw)
    ? personRaw.map(textOf).filter((p): p is string => Boolean(p)).join(' and ') || null
    : asString(personRaw)

  return {
    tradition: asString(data.tradition) ?? asString(data.title) ?? 'A family tradition',
    occasion: asString(data.occasion),
    associated_person,
    known_details,
    missing_details,
  }
}

/* ---------- Real call ---------- */
async function callApi(text: string): Promise<ExtractedMemory> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${API_BASE}/memories/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    })
    if (!res.ok) {
      throw new ExtractError(`The server answered with status ${res.status}.`)
    }
    const json = (await res.json()) as { success?: boolean; data?: Record<string, unknown> }
    if (!json.success || !json.data) {
      throw new ExtractError('The server did not return a memory.')
    }
    return mapResponse(json.data)
  } catch (err) {
    if (err instanceof ExtractError) throw err
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ExtractError('This is taking longer than expected.')
    }
    throw new ExtractError('We could not reach the server.')
  } finally {
    clearTimeout(timer)
  }
}

/* ---------- Mock (kept for offline demos) ---------- */
async function mockExtract(): Promise<ExtractedMemory> {
  await new Promise((resolve) => setTimeout(resolve, 1200))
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

export async function extractMemory(text: string): Promise<ExtractedMemory> {
  return USE_MOCK ? mockExtract() : callApi(text)
}