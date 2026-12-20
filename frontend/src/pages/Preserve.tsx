import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import FlowHeader from '../components/FlowHeader'
import ProgressTrail from '../components/ProgressTrail'
import { USE_MOCK } from '../config'
import { ApiError } from '../services/api'
import { extractMemory, extractMemoryFromImage } from '../services/extractMemory'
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
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [photoSelection, setPhotoSelection] = useState<{ file: File; previewUrl: string } | null>(null)
  const [photoLoading, setPhotoLoading] = useState(false)
  const [photoErrorMessage, setPhotoErrorMessage] = useState<string | null>(null)
  const navigate = useNavigate()
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)
  const isLoading = loading || photoLoading

  useEffect(() => {
    const previewUrl = photoSelection?.previewUrl
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [photoSelection?.previewUrl])

  async function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!text.trim() || isLoading) return
    setLoading(true)
    setErrorMessage(null)
    try {
      let memory: ExtractedMemory
      try {
        memory = await extractMemory(text.trim())
      } catch (error) {
        if (error instanceof ApiError) {
          setErrorMessage(error.message)
          return
        }
        throw error
      }

      sessionStorage.setItem('still_pending_memory', JSON.stringify(memory))
      navigate('/review', { state: { memory } })
    } finally {
      setLoading(false)
    }
  }

  function choosePhoto(file: File | undefined) {
    if (!file) return
    setPhotoSelection({ file, previewUrl: URL.createObjectURL(file) })
    setPhotoErrorMessage(null)
  }

  function removePhoto() {
    setPhotoSelection(null)
    setPhotoErrorMessage(null)
  }

  async function handleReadPhoto() {
    if (!photoSelection || isLoading) return
    setPhotoLoading(true)
    setPhotoErrorMessage(null)
    try {
      let memory: ExtractedMemory
      try {
        memory = await extractMemoryFromImage(photoSelection.file)
      } catch (error) {
        setPhotoErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We couldn't read your photo. Please try again.",
        )
        return
      }

      sessionStorage.setItem('still_pending_memory', JSON.stringify(memory))
      navigate('/review', { state: { memory } })
    } finally {
      setPhotoLoading(false)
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

  return (
    <div className="flow-page">
      <FlowHeader />
      <main className="flow-main preserve-main">
        <Link className="flow-back-link" to="/">&#8592; Back to STILL</Link>
        <div className="preserve-layout">
          <div className="preserve-form-column">
            <section className="flow-panel preserve-panel" aria-labelledby="preserve-title">
              <ProgressTrail current="Remember" />
              <p className="eyebrow"><span className="eyebrow-line" />A memory, at your pace</p>
              <h1 id="preserve-title">Tell us what you remember.</h1>
              <p className="flow-intro">Take your time. Even a few words are enough.</p>
              <form onSubmit={handleContinue}>
                <div className="form-label-row">
                  <label htmlFor="memory-text">Your memory</label>
                  <button className="example-link" type="button" onClick={() => setText(exampleMemory)}>Use an example</button>
                </div>
                <textarea
                  ref={textareaRef}
                  id="memory-text"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="My mother made a special Christmas cake every year..."
                  rows={6}
                  disabled={isLoading}
                />
                <div className="prompt-row" aria-label="Memory prompts">
                  {prompts.map((prompt) => (
                    <button className="prompt-chip" key={prompt.label} type="button" onClick={() => appendPrompt(prompt.prefix)}>
                      {prompt.label}
                    </button>
                  ))}
                </div>
                <div className="character-count" aria-live="polite">{text.length} characters</div>
                <input
                  ref={photoInputRef}
                  className="sr-only"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  tabIndex={-1}
                  aria-hidden="true"
                  onChange={(event) => {
                    choosePhoto(event.currentTarget.files?.[0])
                    event.currentTarget.value = ''
                  }}
                />
                {photoSelection ? (
                  <div className="mt-4 rounded-xl border border-[#C9A66B]/50 bg-[#FBF6EE] p-4 shadow-sm">
                    <div className="flex flex-wrap items-center gap-4">
                      <img
                        className="h-28 w-28 rounded-lg object-cover shadow-sm"
                        src={photoSelection.previewUrl}
                        alt="Preview of the selected handwritten recipe or note"
                      />
                      <div className="min-w-[180px] flex-1">
                        <p className="m-0 break-all text-[16px] font-medium text-[#3B2F2A]">{photoSelection.file.name}</p>
                        <div className="mt-3 flex flex-wrap gap-3">
                          <button
                            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#9B3D4A] bg-transparent px-4 py-2 text-[16px] font-semibold text-[#7D2D39] transition hover:bg-[#F3ECE2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B2F2A] disabled:cursor-not-allowed disabled:opacity-60"
                            type="button"
                            onClick={removePhoto}
                            disabled={isLoading}
                          >
                            Remove photo
                          </button>
                          <button
                            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#9B3D4A] px-5 py-2 text-[16px] font-semibold text-[#FBF6EE] shadow-sm transition hover:bg-[#86333F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B2F2A] disabled:cursor-not-allowed disabled:opacity-60"
                            type="button"
                            onClick={handleReadPhoto}
                            disabled={isLoading}
                          >
                            Read this photo
                          </button>
                        </div>
                      </div>
                    </div>
                    <p className="mb-0 mt-3 text-[15px] leading-relaxed text-[#62564C]">
                      AI reads your photo and may get words wrong. You&apos;ll check everything on the next screen.
                    </p>
                  </div>
                ) : (
                  <button
                    className="photo-drop w-full cursor-pointer rounded-lg px-4 text-[16px] transition hover:border-[#9B3D4A] hover:bg-[#F3ECE2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B2F2A] disabled:cursor-not-allowed disabled:opacity-60"
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault()
                      choosePhoto(event.dataTransfer.files[0])
                    }}
                    disabled={isLoading}
                  >
                    <span className="photo-mark" aria-hidden="true">+</span>
                    <span>Add a photo of a handwritten recipe or note</span>
                  </button>
                )}
                {photoErrorMessage && (
                  <div className="mt-4 rounded-lg border border-[#C9A66B]/60 bg-[#F3ECE2] p-4 text-[#3B2F2A]" role="alert">
                    <p className="text-[16px] font-medium">{photoErrorMessage}</p>
                    <p className="mt-1 text-[15px]">Your photo stays on this device and nothing was saved.</p>
                    <button
                      className="mt-3 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#9B3D4A] px-5 py-2 text-[16px] font-semibold text-[#FBF6EE] shadow-sm transition hover:bg-[#86333F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B2F2A] disabled:cursor-not-allowed disabled:opacity-60"
                      type="button"
                      onClick={handleReadPhoto}
                      disabled={!photoSelection || isLoading}
                    >
                      Try again
                    </button>
                  </div>
                )}
                {photoLoading && <p className="loading-note" role="status" aria-live="polite">Reading your photo carefully...</p>}
                {errorMessage && (
                  <div className="mt-4 rounded-lg border border-[#C9A66B]/60 bg-[#F3ECE2] p-4 text-[#3B2F2A]" role="alert">
                    <p className="text-[16px] font-medium">{errorMessage}</p>
                    <p className="mt-1 text-[15px]">Your words are safe. Nothing was saved.</p>
                    <button
                      className="mt-3 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#9B3D4A] px-5 py-2 text-[15px] font-semibold text-[#FBF6EE] shadow-sm transition hover:bg-[#86333F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B2F2A] disabled:cursor-not-allowed disabled:opacity-60"
                      type="submit"
                      disabled={!text.trim() || isLoading}
                    >
                      Try again
                    </button>
                  </div>
                )}
                <div className="preserve-submit-row">
                  <div className="flex flex-col items-start gap-2">
                    <button
                      className={`button button-primary flow-submit${loading ? ' is-loading' : ''}`}
                      type="submit"
                      disabled={!text.trim() || isLoading}
                    >
                      Continue{!loading && <span aria-hidden="true">&#8594;</span>}
                    </button>
                    {USE_MOCK && <p className="m-0 text-[15px] text-[#75685E]">Demo mode: sample extraction</p>}
                  </div>
                  <p className="reassurance">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 3 5 6v5c0 4.7 3 8.2 7 10 4-1.8 7-5.3 7-10V6l-7-3Z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                    Nothing is saved until you confirm.
                  </p>
                </div>
                {loading && <p className="loading-note" role="status" aria-live="polite">Reading your memory carefully...</p>}
              </form>
            </section>
          </div>
          <aside className="preserve-image-panel" aria-label="A softly lit winter window">
            <img src={candleWindow} alt="A candle glowing beside a winter window" loading="lazy" />
            <div className="preserve-image-wash" />
            <p>Even a few words are enough.</p>
          </aside>
        </div>
      </main>
    </div>
  )
}
