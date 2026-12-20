import { useState, type ChangeEvent, type CSSProperties } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import FlowHeader from '../components/FlowHeader'
import ProgressTrail from '../components/ProgressTrail'
import DetailBadge from '../components/DetailBadge'
import type { Detail, DetailSource, ExtractedMemory, SavedMemory } from '../types/memory'
import cake from '../assets/images/christmas-cake.png'

type DetailRow = Detail & { id: string }
type RouteState = { memory?: ExtractedMemory } | null

function readSessionMemory(): ExtractedMemory | null {
  try {
    const value = sessionStorage.getItem('still_pending_memory')
    return value ? JSON.parse(value) as ExtractedMemory : null
  } catch {
    return null
  }
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

function displayValue(value: unknown): string {
  if (Array.isArray(value)) return value.join(', ')
  return typeof value === 'string' ? value : ''
}

function editableFieldValue(value: string | null | undefined): string {
  if (!value || !value.trim() || value.trim().toLowerCase() === 'not specified') return ''
  return value
}

function autoGrowTextarea(textarea: HTMLTextAreaElement | null) {
  if (!textarea) return
  textarea.style.height = 'auto'
  textarea.style.height = `${textarea.scrollHeight}px`
}

function SourceBadge({ source }: { source: DetailSource }) {
  return <DetailBadge source={source} />
}

function ShieldIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 4.7 3 8.2 7 10 4-1.8 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
}

export default function Review() {
  const location = useLocation()
  const routeState = location.state as RouteState
  const initialMemory = routeState?.memory ?? readSessionMemory()
  const navigate = useNavigate()
  const [tradition, setTradition] = useState(editableFieldValue(initialMemory?.tradition))
  const [occasion, setOccasion] = useState(editableFieldValue(initialMemory?.occasion))
  const [person, setPerson] = useState(editableFieldValue(initialMemory?.associated_person))
  const [known, setKnown] = useState<DetailRow[]>(() => (initialMemory?.known_details ?? []).map((detail) => ({ ...detail, id: createId() })))
  const [missing, setMissing] = useState<DetailRow[]>(() => (initialMemory?.missing_details ?? []).map((detail) => ({ ...detail, id: createId() })))
  const [showAllMissing, setShowAllMissing] = useState(false)
  const [editingMissing, setEditingMissing] = useState<string | null>(null)
  const [remembering, setRemembering] = useState<string | null>(null)
  const [rememberDrafts, setRememberDrafts] = useState<Record<string, string>>({})
  const [highlightedIds, setHighlightedIds] = useState<Set<string>>(() => new Set())
  const visibleMissing = showAllMissing ? missing : missing.slice(0, 4)

  if (!initialMemory) return <Navigate to="/preserve" replace />

  function updateKnown(id: string, value: string) {
    setKnown((items) => items.map((item) => item.id === id ? { ...item, text: value } : item))
  }
  function updateMissing(id: string, value: string) {
    setMissing((items) => items.map((item) => item.id === id ? { ...item, text: value } : item))
  }
  function updateField(setter: (value: string) => void) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setter(event.target.value)
  }
  function addKnownDetail(text = '') {
    const id = createId()
    setKnown((items) => [...items, { id, text, source: 'from_memory' }])
    setHighlightedIds((ids) => new Set(ids).add(id))
  }
  function rememberDetail(item: DetailRow) {
    const text = rememberDrafts[item.id]?.trim()
    if (!text) return
    addKnownDetail(text)
    setMissing((items) => items.filter((detail) => detail.id !== item.id))
    setRemembering(null)
  }
  function saveMemory() {
    const saved: SavedMemory = {
      id: createId(),
      createdAt: new Date().toISOString(),
      tradition: tradition.trim() || 'A family tradition',
      occasion: occasion.trim() || null,
      associated_person: person.trim() || null,
      known_details: known.filter((item) => item.text.trim()).map(({ text, source }) => ({ text: text.trim(), source })),
      missing_details: missing.filter((item) => item.text.trim()).map(({ text }) => ({ text: text.trim(), source: 'unknown' })),
    }
    try {
      const existing = JSON.parse(localStorage.getItem('still_memories') ?? '[]') as SavedMemory[]
      localStorage.setItem('still_memories', JSON.stringify([...existing, saved]))
    } catch {
      localStorage.setItem('still_memories', JSON.stringify([saved]))
    }
    sessionStorage.removeItem('still_pending_memory')
    navigate('/choose')
  }

  return (
    <div className="flow-page">
      <FlowHeader />
      <main className="flow-main review-main">
        <Link className="flow-back-link" to="/preserve">&#8592; Back</Link>
        <div className="review-layout">
          <section className="flow-panel review-panel" aria-labelledby="review-title">
            <ProgressTrail current="Review" />
            <div className="review-intro review-enter" style={{ '--stagger': '80ms' } as CSSProperties}>
              <p className="eyebrow"><span className="eyebrow-line" />A careful first draft</p>
              <h1 id="review-title">Here's what we understood.</h1>
              <p className="flow-intro">Please check it. You're always in charge of what's kept.</p>
            </div>

            <section className="recipe-card review-enter" style={{ '--stagger': '180ms' } as CSSProperties} aria-label="Extracted memory">
              <header className="recipe-card-header">
                <span className="recipe-star" aria-hidden="true">&#10022;</span>
                <div className="recipe-title-field">
                  <label htmlFor="tradition">Tradition</label>
                  <textarea
                    className="recipe-title-input review-auto-textarea"
                    id="tradition"
                    rows={1}
                    value={tradition}
                    placeholder="Not mentioned. Add it if you remember."
                    onChange={(event) => {
                      updateField(setTradition)(event)
                      autoGrowTextarea(event.currentTarget)
                    }}
                    ref={autoGrowTextarea}
                  />
                </div>
              </header>
              <div className="metadata-row">
                <div className="field-group">
                  <label htmlFor="occasion">Occasion</label>
                  <input id="occasion" value={displayValue(occasion)} onChange={updateField(setOccasion)} placeholder="Not mentioned. Add it if you remember." />
                </div>
                <div className="field-group">
                  <label htmlFor="person">Associated person</label>
                  <input id="person" value={displayValue(person)} onChange={updateField(setPerson)} placeholder="Not mentioned. Add it if you remember." />
                </div>
              </div>
            </section>

            <section className="detail-section remembered-section review-enter" style={{ '--stagger': '300ms' } as CSSProperties} aria-labelledby="remembered-heading">
              <div className="detail-heading">
                <h2 id="remembered-heading">What you remembered</h2>
                <span aria-label={`${known.length} ${known.length === 1 ? 'detail' : 'details'}`}>
                  {known.length} {known.length === 1 ? 'detail' : 'details'}
                </span>
              </div>
              <div className="review-detail-list">
                {known.map((item, index) => (
                  <div
                    className={`review-detail known-detail review-enter${highlightedIds.has(item.id) ? ' detail-arrived' : ''}`}
                    style={{ '--stagger': `${420 + index * 120}ms` } as CSSProperties}
                    key={item.id}
                  >
                    <label className="sr-only" htmlFor={`known-${item.id}`}>Remembered detail</label>
                    <textarea
                      className="review-detail-textarea review-auto-textarea"
                      id={`known-${item.id}`}
                      rows={1}
                      value={item.text}
                      onChange={(event) => {
                        updateKnown(item.id, event.currentTarget.value)
                        autoGrowTextarea(event.currentTarget)
                      }}
                      ref={autoGrowTextarea}
                    />
                    <SourceBadge source={item.source} />
                    <button
                      className="remove-detail action-button"
                      type="button"
                      onClick={() => setKnown((items) => items.filter((detail) => detail.id !== item.id))}
                      aria-label="Remove remembered detail"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button className="add-detail action-button" type="button" onClick={() => addKnownDetail()}>+ Add a detail</button>
            </section>

            <section className="detail-section missing-section review-enter" style={{ '--stagger': '560ms' } as CSSProperties} aria-labelledby="missing-heading">
              <div className="detail-heading">
                <h2 id="missing-heading">Not sure yet</h2>
                <span>{missing.length}</span>
              </div>
              <p className="missing-note">We won't guess these. Add them if you remember, or leave them for later.</p>
              <div className="review-detail-list" id="not-sure-items">
                {visibleMissing.map((item, index) => (
                  <div
                    className="review-detail unknown-detail review-enter"
                    style={{ '--stagger': `${660 + index * 120}ms` } as CSSProperties}
                    key={item.id}
                  >
                    <SourceBadge source="unknown" />
                    {remembering === item.id ? (
                      <>
                        <label className="sr-only" htmlFor={`remember-${item.id}`}>What do you remember about this?</label>
                        <textarea
                          className="review-detail-textarea"
                          id={`remember-${item.id}`}
                          rows={1}
                          value={rememberDrafts[item.id] ?? ''}
                          onChange={(event) => setRememberDrafts((drafts) => ({ ...drafts, [item.id]: event.target.value }))}
                          placeholder="What do you remember?"
                          autoFocus
                        />
                        <div className="unknown-actions">
                          <button className="action-button" type="button" onClick={() => rememberDetail(item)} disabled={!rememberDrafts[item.id]?.trim()}>
                            Add to remembered
                          </button>
                          <button className="action-button secondary-action" type="button" onClick={() => setRemembering(null)}>Cancel</button>
                        </div>
                      </>
                    ) : editingMissing === item.id ? (
                      <>
                        <label className="sr-only" htmlFor={`missing-${item.id}`}>Edit detail that is not sure yet</label>
                        <textarea
                          className="review-detail-textarea"
                          id={`missing-${item.id}`}
                          rows={1}
                          value={item.text}
                          onChange={(event) => updateMissing(item.id, event.target.value)}
                        />
                        <div className="unknown-actions">
                          <button className="action-button" type="button" onClick={() => setEditingMissing(null)}>Done</button>
                          <button
                            className="action-button secondary-action quiet-remove-action"
                            type="button"
                            onClick={() => {
                              setMissing((items) => items.filter((detail) => detail.id !== item.id))
                              setEditingMissing(null)
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="unknown-text">{item.text}</span>
                        <div className="unknown-actions">
                          <button className="action-button secondary-action" type="button" onClick={() => setEditingMissing(item.id)}>Edit</button>
                          <button
                            className="action-button remember-action"
                            type="button"
                            onClick={() => {
                              setRememberDrafts((drafts) => ({ ...drafts, [item.id]: '' }))
                              setRemembering(item.id)
                              setEditingMissing(null)
                            }}
                          >
                            I remember this
                          </button>
                          <button
                            className="action-button secondary-action quiet-remove-action"
                            type="button"
                            onClick={() => setMissing((items) => items.filter((detail) => detail.id !== item.id))}
                            aria-label="Remove uncertain detail"
                          >
                            Remove
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
              {missing.length > 4 && (
                <button
                  className="action-button secondary-action missing-expand-button"
                  type="button"
                  aria-expanded={showAllMissing}
                  aria-controls="not-sure-items"
                  onClick={() => setShowAllMissing((showing) => !showing)}
                >
                  {showAllMissing ? 'Show fewer' : `Show ${missing.length - 4} more`}
                </button>
              )}
            </section>

            <div className="review-action-bar">
              <button className="button button-primary" type="button" onClick={saveMemory}>
                Confirm and save <span aria-hidden="true">&#8594;</span>
              </button>
              <Link className="button button-secondary" to="/preserve">Back</Link>
              <p className="review-reassurance"><ShieldIcon />Nothing is saved until you confirm.</p>
            </div>
          </section>
          <aside className="review-image-panel" aria-label="A lovingly made Christmas cake">
            <img src={cake} alt="A Christmas cake decorated and ready to share" loading="lazy" />
            <div className="review-image-wash" />
            <p>Your memory, in your words.</p>
          </aside>
        </div>
      </main>
    </div>
  )
}
