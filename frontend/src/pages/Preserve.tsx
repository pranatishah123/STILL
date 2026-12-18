import { useRef, useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import FlowHeader from '../components/FlowHeader'
import ProgressTrail from '../components/ProgressTrail'
import { extractMemory } from '../services/extractMemory'
import type { ExtractedMemory } from '../types/memory'
import candleWindow from '../assets/images/candle-window.png'

const exampleMemory = 'My mother made a special Christmas cake every year. She soaked the fruits beforehand and added orange zest.'
const prompts = [
  { label: 'Who was it?', prefix: 'Who it was: ' },
  { label: 'What did they do?', prefix: 'What they did: ' },
  { label: 'When did it happen?', prefix: 'When it happened: ' },
  { label: 'What do you wish you remembered?', prefix: 'What I wish I remembered: ' },
]

export default function Preserve() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  async function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!text.trim() || loading) return
    setLoading(true)
    try {
      const memory: ExtractedMemory = await extractMemory(text.trim())
      sessionStorage.setItem('still_pending_memory', JSON.stringify(memory))
      navigate('/review', { state: { memory } })
    } finally {
      setLoading(false)
    }
  }

  function appendPrompt(prefix: string) {
    const separator = text.length > 0 && !text.endsWith('\n') ? '\n' : ''
    const nextText = `${text}${separator}${prefix}`
    setText(nextText)
    requestAnimationFrame(() => {
      textareaRef.current?.focus()
      textareaRef.current?.setSelectionRange(nextText.length, nextText.length)
    })
  }

  return <div className="flow-page"><FlowHeader /><main className="flow-main preserve-main"><Link className="flow-back-link" to="/">&#8592; Back to STILL</Link><div className="preserve-layout"><div className="preserve-form-column"><section className="flow-panel preserve-panel" aria-labelledby="preserve-title"><ProgressTrail current="Remember" /><p className="eyebrow"><span className="eyebrow-line" />A memory, at your pace</p><h1 id="preserve-title">Tell us what you remember.</h1><p className="flow-intro">Take your time. Even a few words are enough.</p><form onSubmit={handleContinue}><div className="form-label-row"><label htmlFor="memory-text">Your memory</label><button className="example-link" type="button" onClick={() => setText(exampleMemory)}>Use an example</button></div><textarea ref={textareaRef} id="memory-text" value={text} onChange={(event) => setText(event.target.value)} placeholder="My mother made a special Christmas cake every year..." rows={6} /><div className="prompt-row" aria-label="Memory prompts">{prompts.map((prompt) => <button className="prompt-chip" key={prompt.label} type="button" onClick={() => appendPrompt(prompt.prefix)}>{prompt.label}</button>)}</div><div className="character-count" aria-live="polite">{text.length} characters</div><div className="photo-drop" aria-disabled="true"><span className="photo-mark" aria-hidden="true">+</span><span>Add a photo, coming soon</span></div><div className="preserve-submit-row"><button className={`button button-primary flow-submit${loading ? ' is-loading' : ''}`} type="submit" disabled={!text.trim() || loading}>Continue{!loading && <span aria-hidden="true">&#8594;</span>}</button><p className="reassurance"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3 5 6v5c0 4.7 3 8.2 7 10 4-1.8 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>Nothing is saved until you confirm.</p></div>{loading && <p className="loading-note" role="status" aria-live="polite">Reading your memory carefully...</p>}</form></section></div><aside className="preserve-image-panel" aria-label="A softly lit winter window"><img src={candleWindow} alt="A candle glowing beside a winter window" loading="lazy" /><div className="preserve-image-wash" /><p>Even a few words are enough.</p></aside></div></main></div>
}
