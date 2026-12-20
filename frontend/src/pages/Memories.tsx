import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DetailBadge from '../components/DetailBadge'
import { searchMemories } from '../services/searchMemories'
import type { SavedMemory } from '../types/memory'

interface MemoryRecord extends SavedMemory {
  sample?: boolean
}

interface InitialMemories {
  memories: MemoryRecord[]
  error: string | null
}

const SAMPLE_SEED_KEY = 'still_memories_samples_seeded'

const sampleMemories: MemoryRecord[] = [
  {
    id: 'sample-christmas-cake',
    createdAt: '2025-12-24T12:00:00.000Z',
    tradition: 'Making a special Christmas cake',
    occasion: 'Christmas',
    associated_person: 'Mother',
    known_details: [
      { text: 'The fruit was prepared before baking.', source: 'from_memory' },
      { text: 'The cake was shared with family at Christmas.', source: 'from_memory' },
    ],
    missing_details: [{ text: 'One part of the tradition is still unclear.', source: 'unknown' }],
    choice: 'continue',
    sample: true,
  },
  {
    id: 'sample-diwali-lamps',
    createdAt: '2025-10-20T12:00:00.000Z',
    tradition: 'Diwali lamp-lighting evening',
    occasion: 'Diwali',
    associated_person: 'Grandmother',
    known_details: [
      { text: 'The family lit lamps together in the evening.', source: 'from_memory' },
      { text: 'Everyone gathered before the lights were placed.', source: 'from_memory' },
    ],
    missing_details: [{ text: 'A detail about the evening is still to be remembered.', source: 'unknown' }],
    choice: 'preserve',
    sample: true,
  },
  {
    id: 'sample-sunday-lunch',
    createdAt: '2025-08-03T12:00:00.000Z',
    tradition: 'Sunday family lunch',
    occasion: 'Sunday',
    associated_person: 'Family',
    known_details: [
      { text: 'The family sat down to lunch together.', source: 'from_memory' },
      { text: 'Conversation was part of the gathering.', source: 'from_memory' },
    ],
    missing_details: [{ text: 'Another part of this tradition is not clear yet.', source: 'unknown' }],
    choice: 'adapt',
    sample: true,
  },
]

const choiceLabels: Record<NonNullable<SavedMemory['choice']>, string> = {
  preserve: 'Preserve',
  continue: 'Continue',
  adapt: 'Adapt',
}

const imageModules = import.meta.glob('../assets/images/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

function findImage(pattern: RegExp): string | undefined {
  const key = Object.keys(imageModules).find((path) => pattern.test(path))
  return key ? imageModules[key] : undefined
}

const MEMORIES_IMAGE =
  findImage(/memories[-_ ]?page\.[a-z0-9]+$/i) ?? findImage(/old[-_ ]?kitchen\.[a-z0-9]+$/i)

function loadInitialMemories(): InitialMemories {
  try {
    const raw = localStorage.getItem('still_memories')
    const stored: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(stored)) {
      return { memories: [], error: 'Your saved memories could not be read. Please refresh and try again.' }
    }

    const alreadyInitialized = localStorage.getItem(SAMPLE_SEED_KEY) === 'true'
    if (stored.length === 0 && !alreadyInitialized) {
      localStorage.setItem('still_memories', JSON.stringify(sampleMemories))
      localStorage.setItem(SAMPLE_SEED_KEY, 'true')
      return { memories: sampleMemories, error: null }
    }

    if (!alreadyInitialized) localStorage.setItem(SAMPLE_SEED_KEY, 'true')
    return { memories: stored as MemoryRecord[], error: null }
  } catch {
    return { memories: [], error: 'Your saved memories could not be read. Please refresh and try again.' }
  }
}

function formatDate(createdAt: string): string {
  const date = new Date(createdAt)
  return Number.isNaN(date.getTime())
    ? 'Date not recorded'
    : new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'long', day: 'numeric' }).format(date)
}

function SearchIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export default function Memories() {
  const navigate = useNavigate()
  const [initial] = useState(loadInitialMemories)
  const [memories, setMemories] = useState(initial.memories)
  const [storageError, setStorageError] = useState(initial.error)
  const [query, setQuery] = useState('')
  const [selectedMemory, setSelectedMemory] = useState<MemoryRecord | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const returnFocusRef = useRef<HTMLButtonElement | null>(null)
  const deleteActionRef = useRef<HTMLButtonElement>(null)
  const cancelDeleteRef = useRef<HTMLButtonElement>(null)
  const wasConfirmingDeleteRef = useRef(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const deleteTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const filteredMemories = useMemo(
    () => searchMemories(query, memories).sort((first, second) => {
      const firstCreatedAt = Date.parse(first.createdAt)
      const secondCreatedAt = Date.parse(second.createdAt)
      return Number.isNaN(firstCreatedAt) || Number.isNaN(secondCreatedAt)
        ? 0
        : secondCreatedAt - firstCreatedAt
    }),
    [query, memories],
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (selectedMemory && !dialog.open) dialog.showModal()
    if (!selectedMemory && dialog.open) dialog.close()
  }, [selectedMemory])

  useEffect(() => {
    if (confirmDelete) {
      wasConfirmingDeleteRef.current = true
      cancelDeleteRef.current?.focus()
    } else if (wasConfirmingDeleteRef.current) {
      wasConfirmingDeleteRef.current = false
      if (selectedMemory) deleteActionRef.current?.focus()
    }
  }, [confirmDelete, selectedMemory])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleCancel = (event: Event) => {
      event.preventDefault()
      setConfirmDelete(false)
      setSelectedMemory(null)
    }
    dialog.addEventListener('cancel', handleCancel)
    return () => dialog.removeEventListener('cancel', handleCancel)
  }, [])

  useEffect(
    () => () => {
      if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current)
    },
    [],
  )

  function openDetails(memory: MemoryRecord, event: MouseEvent<HTMLButtonElement>) {
    returnFocusRef.current = event.currentTarget
    setConfirmDelete(false)
    setSelectedMemory(memory)
  }

  function closeDetails() {
    setConfirmDelete(false)
    setSelectedMemory(null)
  }

  function continueMemory() {
    if (!selectedMemory) return
    const updatedMemory = { ...selectedMemory, createdAt: new Date().toISOString() }
    try {
      const nextMemories = memories.filter((memory) => memory.id !== updatedMemory.id)
      nextMemories.push(updatedMemory)
      localStorage.setItem('still_memories', JSON.stringify(nextMemories))
      setMemories(nextMemories)
      closeDetails()
      navigate('/choose')
    } catch {
      setStorageError('This memory could not be updated. Please try again.')
    }
  }

  function deleteMemory() {
    if (!selectedMemory) return
    try {
      const rawMemories = localStorage.getItem('still_memories')
      const storedMemories: unknown = rawMemories ? JSON.parse(rawMemories) : []
      const rawTasks = localStorage.getItem('still_tasks')
      const storedTasks: unknown = rawTasks ? JSON.parse(rawTasks) : []
      if (!Array.isArray(storedMemories) || !Array.isArray(storedTasks)) {
        throw new Error('Saved data is not in the expected format.')
      }

      const nextMemories = (storedMemories as MemoryRecord[]).filter(
        (memory) => memory.id !== selectedMemory.id,
      )
      const nextTasks = (storedTasks as Array<{ memoryId?: string }>).filter(
        (task) => task && task.memoryId !== selectedMemory.id,
      )
      localStorage.setItem('still_memories', JSON.stringify(nextMemories))
      localStorage.setItem('still_tasks', JSON.stringify(nextTasks))

      setStorageError(null)
      if (deleteTimerRef.current) clearTimeout(deleteTimerRef.current)
      setRemovingId(selectedMemory.id)
      closeDetails()
      deleteTimerRef.current = setTimeout(() => {
        setMemories(nextMemories)
        setRemovingId(null)
        searchInputRef.current?.focus()
      }, 320)
    } catch {
      setStorageError('This memory could not be removed. Please try again.')
    }
  }

  return (
    <main className="min-h-screen bg-[#FBF6EE] text-[#3B2F2A]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @keyframes memoriesRise { from { opacity: .7; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes memoriesHeroRise { from { opacity: .82; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .memories-card-enter { animation: memoriesRise .55s ease-out both; }
        .memories-hero-content { animation: memoriesHeroRise .7s ease-out both; }
        .memories-hero-wash { background: linear-gradient(90deg,rgba(40,28,22,.88) 0%,rgba(40,28,22,.68) 48%,rgba(40,28,22,.15) 100%),linear-gradient(0deg,rgba(40,28,22,.38),transparent 28%); }
        .memories-search-input::-webkit-search-cancel-button { display: none; }
        .memories-page .detail-badge, .memory-dialog .detail-badge { font-size: 15px; }
        .memories-page .detail-badge svg, .memory-dialog .detail-badge svg { width: 18px; height: 18px; }
        .memory-dialog { width: min(760px, calc(100vw - 32px)); max-width: 760px; max-height: calc(100dvh - 32px); margin: auto; padding: 0; overflow: auto; border: 1px solid #D9C7A3; border-radius: 24px; color: #3B2F2A; background: #FBF6EE; box-shadow: 0 24px 80px rgba(35,25,20,.3); }
        .memory-dialog::backdrop { background: rgba(35,25,20,.62); backdrop-filter: blur(3px); }
        @media (max-width: 767px) { .memories-hero-wash { background: linear-gradient(90deg,rgba(40,28,22,.82),rgba(40,28,22,.78)),linear-gradient(0deg,rgba(40,28,22,.38),transparent 28%); } }
        @media (prefers-reduced-motion: reduce) { .memories-card-enter, .memories-hero-content { animation: none !important; } }
      `}</style>

      <header className="border-b border-[#E9DCC3]">
        <div className="mx-auto max-w-[1320px] px-6 py-5 sm:px-10">
          <Link to="/" className="text-[30px] font-bold" style={{ fontFamily: "'Fraunces', Georgia, serif" }} aria-label="STILL home">
            STILL<span className="text-[#9B3D4A]">.</span>
          </Link>
        </div>
      </header>

      <section
        aria-labelledby="memories-title"
        className="memories-hero relative isolate flex min-h-[420px] items-center overflow-hidden rounded-b-[32px] bg-[#3B2F2A] md:min-h-[520px]"
      >
        {MEMORIES_IMAGE ? (
          <img
            src={MEMORIES_IMAGE}
            alt="A sepia-toned family photograph and keepsakes arranged on a wooden shelf."
            className="absolute inset-0 h-full w-full object-cover object-[78%_55%]"
            style={{ filter: 'sepia(.2)' }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#6B5A52] to-[#3B2F2A]" />
        )}
        <div className="memories-hero-wash absolute inset-0" />
        <div className="memories-hero-content relative z-10 mx-auto w-full max-w-[1320px] px-6 py-12 sm:px-10 md:py-16">
          <div className="max-w-[560px] text-[#FBF6EE] [text-shadow:0_2px_12px_rgba(20,12,8,0.42)]">
            <p className="mb-5 text-[15px] font-semibold uppercase tracking-[0.22em] text-[#C9A66B]">Kept safely</p>
            <h1 id="memories-title" className="text-[44px] leading-[1.05] sm:text-[64px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              Your memories
            </h1>
            <p className="mt-5 max-w-[38rem] text-[19px] leading-relaxed text-[#FBF6EE]/90">
              Everything here is private to you. You can remove anything at any time.
            </p>
            <Link
              to="/preserve"
              className="mt-7 inline-flex min-h-[56px] items-center justify-center rounded-lg bg-[#9B3D4A] px-7 py-3.5 text-[17px] font-semibold text-[#FBF6EE] shadow-[0_8px_24px_rgba(24,13,10,.3)] transition hover:-translate-y-0.5 hover:bg-[#86333F] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#C9A66B]"
            >
              Preserve a new memory
            </Link>
          </div>
        </div>

        <p className="absolute bottom-6 right-6 z-10 text-right text-[17px] italic text-[#FBF6EE] [text-shadow:0_2px_10px_rgba(20,12,8,.75)] sm:bottom-8 sm:right-10" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
          Some things are worth keeping.
        </p>
      </section>

      <div className="memories-page mx-auto max-w-[1320px] px-6 pb-20 sm:px-10">
        <section aria-label="Search memories" className="relative z-10 mx-auto -mt-[58px] max-w-[900px]">
          <div className="rounded-full border border-[#E6D6B8] bg-white px-5 py-4 shadow-[0_14px_38px_rgba(59,47,42,.16)] sm:px-8">
            <label htmlFor="memory-search" className="mb-2 block text-[15px] font-semibold text-[#3B2F2A]">
              Search your memories
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#5C4D45]">
                <SearchIcon />
              </span>
              <input
                ref={searchInputRef}
                id="memory-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by tradition, occasion, person, or detail"
                className="memories-search-input min-h-[54px] w-full rounded-full border border-[#D9C7A3] bg-[#FBF6EE] pl-14 pr-12 text-[16px] text-[#3B2F2A] placeholder:text-[#6B5A52] focus:border-[#9B3D4A] focus:outline-none focus:ring-2 focus:ring-[#9B3D4A]/30"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery('')
                    searchInputRef.current?.focus()
                  }}
                  className="absolute inset-y-0 right-3 my-auto grid h-10 w-10 place-items-center rounded-full text-[24px] leading-none text-[#5C4D45] transition hover:bg-[#E9DCC3] focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-[#9B3D4A]"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </section>

        {storageError && (
          <p className="mt-6 rounded-xl border border-[#9B3D4A]/40 bg-white px-5 py-4 text-[16px] text-[#76323D]" role="alert">
            {storageError}
          </p>
        )}

        {memories.length === 0 ? (
          <section className="mt-14 rounded-3xl border border-[#E6D6B8] bg-white px-7 py-12 text-center shadow-sm sm:py-16">
            <h2 className="text-[28px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
              Nothing here yet. Whenever you&rsquo;re ready.
            </h2>
            <Link
              to="/preserve"
              className="mt-7 inline-flex min-h-[52px] items-center justify-center rounded-lg bg-[#9B3D4A] px-6 py-3 text-[16px] font-semibold text-[#FBF6EE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A]"
            >
              Preserve a new memory
            </Link>
          </section>
        ) : filteredMemories.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-[#B9A99B] bg-white/70 px-6 py-10 text-center text-[18px] text-[#4F4038]">
            No memories match that.
          </p>
        ) : (
          <section aria-label="Your saved memories" className="mt-14">
            <ul className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredMemories.map((memory, index) => (
                <li
                  key={memory.id}
                  className={`h-full transition-[opacity,transform] duration-300 ${
                    removingId === memory.id ? 'pointer-events-none scale-[.97] opacity-0' : ''
                  }`}
                >
                  <button
                    type="button"
                    disabled={removingId !== null}
                    aria-haspopup="dialog"
                    onClick={(event) => openDetails(memory, event)}
                    className="memories-card-enter flex h-full w-full flex-col rounded-3xl border border-[#E6D6B8] bg-white p-7 text-left shadow-md transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#9B3D4A]"
                    style={{ animationDelay: `${Math.min(index, 8) * 120}ms` }}
                  >
                    <span className="text-[23px] leading-snug text-[#3B2F2A]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                      {memory.tradition}
                    </span>
                    <div className="mt-auto w-full">
                      <div className="mt-4 flex flex-wrap gap-2">
                        {memory.occasion && (
                          <span className="rounded-full bg-[#F3ECE2] px-3 py-1.5 text-[15px] text-[#51433C]">{memory.occasion}</span>
                        )}
                        {memory.associated_person && (
                          <span className="rounded-full bg-[#F3ECE2] px-3 py-1.5 text-[15px] text-[#51433C]">With {memory.associated_person}</span>
                        )}
                      </div>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <DetailBadge source="from_memory" countText={`${memory.known_details.length} from your memory`} />
                        <DetailBadge source="unknown" countText={`${memory.missing_details.length} not sure yet`} />
                      </div>
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEE5D9] pt-5">
                        <div className="flex flex-wrap items-center gap-3">
                          {memory.choice && (
                            <span className="rounded-md bg-[#E9EEE6] px-3 py-1.5 text-[15px] font-medium text-[#3D5340]">
                              {choiceLabels[memory.choice]}
                            </span>
                          )}
                          {memory.sample && (
                            <span className="rounded-md border border-[#8FA3B0] px-3 py-1.5 text-[15px] font-medium text-[#38505C]">
                              Sample
                            </span>
                          )}
                        </div>
                        <time className="text-[15px] text-[#62564C]" dateTime={memory.createdAt}>
                          {formatDate(memory.createdAt)}
                        </time>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="memory-dialog"
        aria-labelledby={confirmDelete ? 'delete-memory-title' : 'memory-detail-title'}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            closeDetails()
          }
        }}
        onClose={() => {
          if (returnFocusRef.current?.isConnected) returnFocusRef.current.focus()
        }}
      >
        {selectedMemory && (
          <div className="p-7 sm:p-10">
            {confirmDelete ? (
              <section aria-labelledby="delete-memory-title">
                <h2 id="delete-memory-title" className="text-[30px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                  Remove this memory?
                </h2>
                <p className="mt-3 text-[17px] leading-relaxed text-[#5C4D45]">This can&rsquo;t be undone.</p>
                {storageError && <p className="mt-4 text-[16px] text-[#76323D]" role="alert">{storageError}</p>}
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    ref={cancelDeleteRef}
                    autoFocus
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[50px] rounded-lg border border-[#D9C7A3] px-6 py-3 text-[16px] font-medium text-[#3B2F2A] hover:bg-[#F3ECE2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={deleteMemory}
                    className="min-h-[50px] rounded-lg bg-[#9B3D4A] px-6 py-3 text-[16px] font-semibold text-[#FBF6EE] hover:bg-[#86333F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A]"
                  >
                    Remove
                  </button>
                </div>
              </section>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <h2 id="memory-detail-title" className="max-w-[35rem] text-[30px] leading-tight sm:text-[36px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                    {selectedMemory.tradition}
                  </h2>
                  <button
                    type="button"
                    onClick={closeDetails}
                    aria-label="Close memory details"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-[#D9C7A3] text-[20px] hover:bg-[#F3ECE2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A]"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedMemory.occasion && (
                    <span className="rounded-full bg-[#F3ECE2] px-3 py-1.5 text-[15px]">{selectedMemory.occasion}</span>
                  )}
                  {selectedMemory.associated_person && (
                    <span className="rounded-full bg-[#F3ECE2] px-3 py-1.5 text-[15px]">With {selectedMemory.associated_person}</span>
                  )}
                  {selectedMemory.choice && (
                    <span className="rounded-full bg-[#E9EEE6] px-3 py-1.5 text-[15px] text-[#3D5340]">
                      {choiceLabels[selectedMemory.choice]}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-[15px] text-[#62564C]">Saved {formatDate(selectedMemory.createdAt)}</p>
                <div className="mt-8 grid gap-8 sm:grid-cols-2">
                  <section aria-labelledby="memory-known-title">
                    <h3 id="memory-known-title" className="text-[22px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                      From your memory
                    </h3>
                    {selectedMemory.known_details.length > 0 ? (
                      <ul className="mt-4 space-y-3">
                        {selectedMemory.known_details.map((detail, index) => (
                          <li key={`${detail.text}-${index}`} className="rounded-xl border border-[#E6D6B8] bg-white p-4">
                            <p className="text-[16px] leading-relaxed">{detail.text}</p>
                            <div className="mt-3"><DetailBadge source={detail.source} /></div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-4 text-[16px] text-[#5C4D45]">No remembered details have been added yet.</p>
                    )}
                  </section>
                  <section aria-labelledby="memory-unknown-title">
                    <h3 id="memory-unknown-title" className="text-[22px]" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
                      Not sure yet
                    </h3>
                    {selectedMemory.missing_details.length > 0 ? (
                      <ul className="mt-4 space-y-3">
                        {selectedMemory.missing_details.map((detail, index) => (
                          <li key={`${detail.text}-${index}`} className="rounded-xl border border-dashed border-[#B9A99B] bg-[#F6EFE4] p-4">
                            <p className="text-[16px] leading-relaxed">{detail.text}</p>
                            <div className="mt-3"><DetailBadge source="unknown" /></div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-4 text-[16px] text-[#5C4D45]">Nothing is marked as unknown.</p>
                    )}
                  </section>
                </div>
                {storageError && (
                  <p className="mt-6 text-[16px] text-[#76323D]" role="alert">{storageError}</p>
                )}
                <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-[#E6D6B8] pt-6">
                  <button
                    type="button"
                    onClick={continueMemory}
                    className="min-h-[52px] rounded-lg bg-[#9B3D4A] px-6 py-3 text-[16px] font-semibold text-[#FBF6EE] hover:bg-[#86333F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A]"
                  >
                    Continue this tradition
                  </button>
                  <button
                    type="button"
                    ref={deleteActionRef}
                    onClick={() => setConfirmDelete(true)}
                    className="min-h-[50px] rounded-lg px-5 py-3 text-[16px] font-medium text-[#76323D] underline underline-offset-4 hover:bg-[#F3E6C8]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A]"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </dialog>
    </main>
  )
}
