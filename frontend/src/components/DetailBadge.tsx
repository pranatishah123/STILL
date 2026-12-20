import type { DetailSource } from '../types/memory'

export default function DetailBadge({ source, countText }: { source: DetailSource; countText?: string }) {
  if (source === 'from_memory') return <span className="detail-badge from-memory"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4 10 4 4 8-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>{countText ?? 'From your memory'}</span>
  if (source === 'ai_suggestion') return <span className="detail-badge ai-memory"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m10 2 1.6 5.1L17 9l-5.4 1.9L10 16l-1.7-5.1L3 9l5.3-1.9L10 2Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" /></svg>AI suggestion <small>suggested</small></span>
  return <span className="detail-badge not-sure"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4"/><path d="M7.9 7.5a2.15 2.15 0 1 1 3.45 1.72c-.88.66-1.35 1.1-1.35 2.28m0 2.1h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>{countText ?? 'Not sure yet'}</span>
}
