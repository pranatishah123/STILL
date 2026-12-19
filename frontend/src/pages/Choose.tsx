import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import DetailBadge from '../components/DetailBadge'
import FlowHeader from '../components/FlowHeader'
import ProgressTrail from '../components/ProgressTrail'
import type { SavedMemory } from '../types/memory'
import dough from '../assets/images/dough-hands.png'

type Choice = 'preserve' | 'continue' | 'adapt'
const options: { id: Choice; title: string; sublabel: string; description: string; icon: 'jar' | 'candle' | 'leaf' }[] = [
  { id: 'preserve', title: 'Preserve', sublabel: 'Keep it as it is', description: 'Keep it as a memory. Nothing more is needed.', icon: 'jar' },
  { id: 'continue', title: 'Continue', sublabel: 'Bring it back as it was', description: 'Bring the tradition back, using what you remember.', icon: 'candle' },
  { id: 'adapt', title: 'Adapt', sublabel: 'Make it your own', description: 'Make your own version, and keep what mattered.', icon: 'leaf' },
]
const adaptations = ['Eggless', 'Vegan', 'Smaller portion', 'Less sugar', 'Gluten-free', 'For one person']

function readMemory(): SavedMemory | null {
  try {
    const memories = JSON.parse(localStorage.getItem('still_memories') ?? '[]') as SavedMemory[]
    return Array.isArray(memories) && memories.length ? memories[memories.length - 1] : null
  } catch { return null }
}

function ChoiceIcon({ name }: { name: 'jar' | 'candle' | 'leaf' }) {
  if (name === 'jar') return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M14 6h12m-11 0v5l-4 4v17a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V15l-4-4V6M12 18h16" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M17 24h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
  if (name === 'candle') return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 5c4 5-1 7 1 11 3-2 4-5 4-7 5 5 8 10 7 16-1 7-5 11-12 11S8 32 8 25c0-6 4-11 10-17 0 5 0 8 2 10 2-4 1-8 0-13Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M18 29c-1 2 0 4 2 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 34C11 28 7 21 10 13c6 0 10 3 11 9 1-8 5-12 12-13 1 11-3 19-13 25Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 34c0-7 3-13 10-19" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
}

export default function Choose() {
  const memory = readMemory()
  const navigate = useNavigate()
  const [choice, setChoice] = useState<Choice | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [notes, setNotes] = useState('')
  const [preserved, setPreserved] = useState(false)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  if (!memory) return <Navigate to="/preserve" replace />
  const activeMemory: SavedMemory = memory

  function save(next: Choice, adaptNotes?: string) {
    const updated: SavedMemory = { ...activeMemory, choice: next, ...(adaptNotes !== undefined ? { adaptNotes } : {}) }
    try {
      const list = JSON.parse(localStorage.getItem('still_memories') ?? '[]') as SavedMemory[]
      const index = list.findIndex((item) => item.id === activeMemory.id)
      if (index >= 0) list[index] = updated
      localStorage.setItem('still_memories', JSON.stringify(list))
    } catch { localStorage.setItem('still_memories', JSON.stringify([updated])) }
    if (next === 'preserve') setPreserved(true)
    else navigate('/plan')
  }
  function keyChoice(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(event.key)) return
    event.preventDefault()
    const next = (index + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length
    setChoice(options[next].id)
    cards.current[next]?.focus()
  }
  const adaptNotes = [...selected, notes.trim()].filter(Boolean).join(', ')

  return <div className="flow-page choose-page"><FlowHeader/><main className="flow-main choose-main"><div className="choose-layout"><section className="flow-panel choose-panel" aria-labelledby="choose-title"><ProgressTrail current="Choose"/><div className="choose-intro"><p className="eyebrow"><span className="eyebrow-line"/>A choice, whenever you're ready</p><h1 id="choose-title">What would you like to do with this memory?</h1><p className="flow-intro">There's no right answer. Keeping it as a memory is enough.</p></div>
    <section className="choose-memory-summary" aria-label="Memory summary"><div className="choose-summary-head"><div className="choose-memory-title"><span className="recipe-star" aria-hidden="true">&#10038;</span><h2>{memory.tradition}</h2></div><div className="choose-tags">{memory.occasion && <span>{memory.occasion}</span>}{memory.associated_person && <span>With {memory.associated_person}</span>}</div><div className="choose-counts"><DetailBadge source="from_memory" countText={String(memory.known_details.length) + ' from your memory'}/><DetailBadge source="unknown" countText={String(memory.missing_details.length) + ' not sure yet'}/></div><button className="choose-details-toggle" type="button" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>{expanded?'Hide details':'See details'} <span aria-hidden="true">{expanded?'−':'+'}</span></button></div>{expanded && <div className="choose-detail-list">{memory.known_details.map((detail,index)=><div className="choose-detail-row" key={'known-'+index}><span>{detail.text}</span><DetailBadge source={detail.source}/></div>)}{memory.missing_details.map((detail,index)=><div className="choose-detail-row" key={'missing-'+index}><span>{detail.text}</span><DetailBadge source="unknown"/></div>)}</div>}</section>
    <fieldset className="choice-fieldset"><legend><span>Choose what feels right for you</span><span className="choice-hint">Your choice</span></legend><div className="choice-grid" role="radiogroup" aria-label="Choose how to keep this memory">{options.map((item,index)=><button ref={(element)=>{cards.current[index]=element}} key={item.id} type="button" role="radio" aria-checked={choice===item.id} tabIndex={choice===item.id||(!choice&&index===0)?0:-1} className={'choice-card'+(choice===item.id?' is-selected':'')} onClick={()=>setChoice(item.id)} onKeyDown={(event)=>keyChoice(event,index)} style={{'--choice-delay':(index*120)+'ms'} as CSSProperties}><span className="choice-icon"><ChoiceIcon name={item.icon}/></span><span className="choice-check" aria-hidden="true">&#10003;</span><span className="choice-title">{item.title}</span><span className="choice-sublabel">{item.sublabel}</span><span className="choice-description">{item.description}</span></button>)}</div></fieldset>
    {choice && <section key={choice} className="choice-panel-content" aria-live="polite">{choice==='preserve' && <><p>Your memory is saved just as you confirmed it.</p>{preserved?<div role="status" className="preserve-confirmation"><p>Kept safely. You can come back to it whenever you like.</p><Link className="text-link" to="/">Back to STILL <span aria-hidden="true">&#8594;</span></Link></div>:<button className="button button-primary" type="button" onClick={()=>save('preserve')}>Keep as a memory <span aria-hidden="true">&#8594;</span></button>}</>}{choice==='continue' && <><p>We'll build your plan from what you remembered. Anything marked “Not sure yet” stays that way, we won't guess.</p><div className="plan-preview"><strong>Your plan will have</strong><span><DetailBadge source="from_memory" countText="Ingredients you remember"/></span><span><DetailBadge source="from_memory" countText="Steps you remember"/></span><span><DetailBadge source="unknown" countText="What we still don't know"/></span></div><button className="button button-primary" type="button" onClick={()=>save('continue')}>Continue this tradition <span aria-hidden="true">&#8594;</span></button></>}{choice==='adapt' && <><p className="adapt-label">What would you like to change?</p><div className="adapt-chips">{adaptations.map((item)=><button type="button" key={item} className={'adapt-chip'+(selected.includes(item)?' is-selected':'')} aria-pressed={selected.includes(item)} onClick={()=>setSelected((values)=>values.includes(item)?values.filter((value)=>value!==item):[...values,item])}>{item}</button>)}</div><label className="adapt-label" htmlFor="adapt-notes">Anything else? <span>(optional)</span></label><textarea className="adapt-textarea" id="adapt-notes" rows={3} value={notes} onChange={(event)=>setNotes(event.target.value)}/><p className="adapt-assurance">We'll show your version next to the original, with every change marked.</p><button className="button button-primary" type="button" disabled={!adaptNotes} onClick={()=>save('adapt',adaptNotes)}>Create my version <span aria-hidden="true">&#8594;</span></button></>}</section>}
    <Link className="choose-back" to="/review"><span aria-hidden="true">&#8592;</span> Back to review</Link></section><aside className="choose-image-panel" aria-label="Hands preparing a family recipe"><img src={dough} alt="Hands working together to prepare dough for a family tradition" loading="lazy"/><div className="choose-image-wash"/><p>The tradition is yours to carry, or to keep.</p></aside></div></main></div>
}
