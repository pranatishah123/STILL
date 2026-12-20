// src/pages/Plan.tsx
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  generatePlan,
  type Detail,
  type DetailSource,
  type Plan as PlanData,
  type PlanItem,
  type PlanStep,
  type StoredMemory,
} from '../services/generatePlan'

/* ---------- Image: uses a "plan...page" asset, falls back to christmas-cake ---------- */
const imageModules = import.meta.glob('../assets/images/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

function findImage(pattern: RegExp): string | undefined {
  const key = Object.keys(imageModules).find((k) => pattern.test(k))
  return key ? imageModules[key] : undefined
}

const PLAN_IMAGE =
  findImage(/plan[-_ ]*page\.[a-z0-9]+$/i) ?? findImage(/christmas-cake\.[a-z0-9]+$/i)

/* ---------- Storage helpers ---------- */
function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage can be unavailable; the page keeps working in memory */
  }
}

function loadLatestMemory(): StoredMemory | null {
  const all = readJson<StoredMemory[]>('still_memories', [])
  if (!Array.isArray(all) || all.length === 0) return null
  const latest = [...all].sort((a, b) =>
    String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')),
  )[0]
  return {
    ...latest,
    known_details: latest.known_details ?? [],
    missing_details: latest.missing_details ?? [],
  }
}

/* ---------- Style tokens ---------- */
const heading = { fontFamily: "'Fraunces', Georgia, serif" }

const btnPrimary =
  'inline-flex items-center justify-center rounded-lg bg-[#9B3D4A] px-7 py-3.5 text-[17px] font-semibold text-[#FBF6EE] transition hover:bg-[#86333F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A] disabled:cursor-not-allowed disabled:opacity-50'

const btnQuiet =
  'rounded-full border border-[#D9C7A3] bg-white px-5 py-2 text-[16px] font-medium text-[#3B2F2A] transition hover:bg-[#F3E6C8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B3D4A]'

const STYLES = `
@keyframes stillGlow { 0%,100% { opacity:.55; transform:scale(1) } 50% { opacity:1; transform:scale(1.1) } }
.still-glow { animation: stillGlow 4s ease-in-out infinite; }
@keyframes planFadeUp { from { opacity:.65; transform:translateY(14px) } to { opacity:1; transform:translateY(0) } }
.plan-reveal { animation: planFadeUp .65s ease-out var(--plan-delay,0ms) both; }
@media (prefers-reduced-motion: reduce) {
  .still-glow { animation: none !important; }
  .still-meter { transition: none !important; }
  .plan-reveal { animation: none !important; }
}
`

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/* ---------- Small components ---------- */
function SourceBadge({ source }: { source: DetailSource }) {
  const map: Record<DetailSource, { label: string; cls: string; icon: string }> = {
    from_memory: {
      label: 'From your memory',
      cls: 'bg-[#F3E6C8] text-[#5E4A1A] border-transparent',
      icon: '✓',
    },
    ai_suggestion: {
      label: 'AI suggestion',
      cls: 'bg-[#E3EAEE] text-[#3A4C57] border-transparent',
      icon: '✦',
    },
    unknown: {
      label: 'Not sure yet',
      cls: 'bg-transparent text-[#6B5A52] border-dashed border-[#9C8B80]',
      icon: '?',
    },
  }
  const s = map[source]
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1 text-[15px] font-medium ${s.cls}`}
    >
      <span aria-hidden="true">{s.icon}</span>
      {s.label}
    </span>
  )
}

function Trail() {
  const steps = ['Remember', 'Review', 'Choose', 'Plan']
  return (
    <nav aria-label="Progress" className="mb-5">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[16px] text-[#7A6A60]">
        {steps.map((s, i) => {
          const current = s === 'Plan'
          return (
            <li key={s} className="flex items-center gap-3">
              <span
                aria-current={current ? 'step' : undefined}
                className={`flex items-center gap-2 ${current ? 'font-semibold text-[#6B5420]' : ''}`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-2.5 w-2.5 rounded-full border ${
                    current ? 'border-[#C9A66B] bg-[#C9A66B]' : 'border-[#B9A99B]'
                  }`}
                />
                {s}
              </span>
              {i < steps.length - 1 && <span aria-hidden="true">›</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function Section({
  id,
  title,
  intro,
  delay = 0,
  compact = false,
  children,
}: {
  id: string
  title: string
  intro?: string
  delay?: number
  compact?: boolean
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={id}
      className={`plan-reveal border-t border-[#C9A66B]/50 ${compact ? 'pt-4' : 'pt-8'}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <h2
        id={id}
        className={`${compact ? 'text-[26px] sm:text-[28px]' : 'text-[32px] sm:text-[36px]'} leading-tight`}
        style={heading}
      >
        {title}
      </h2>
      {intro && (
        <p className={`mt-2 max-w-[40rem] ${compact ? 'text-[16px]' : 'text-[18px]'} leading-relaxed text-[#6B5A52]`}>
          {intro}
        </p>
      )}
      <div className={compact ? 'mt-4' : 'mt-8'}>{children}</div>
    </section>
  )
}

function ItemRow({
  item,
  flash,
  timeline = false,
  onConfirm,
  onRemove,
  onKeep,
}: {
  item: PlanItem
  flash: boolean
  timeline?: boolean
  onConfirm: (value: string) => void
  onRemove: () => void
  onKeep: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [whyOpen, setWhyOpen] = useState(false)
  const isUnknown = item.source === 'unknown'
  const isAi = item.source === 'ai_suggestion'

  return (
    <li
      className={`relative ${
        timeline
          ? 'px-3 py-3 text-[16px] transition-colors hover:bg-white/60'
          : 'h-full rounded-2xl border p-6 text-[18px] shadow-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7'
      } ${
        timeline ? 'border-b border-[#E6D6B8]' : ''
      } ${
        isUnknown
          ? timeline
            ? 'border-dashed border-[#B9A99B] bg-[#F6EFE4]/60'
            : 'rounded-2xl border-dashed border-[#B9A99B] bg-[#F6EFE4]'
          : timeline
            ? 'bg-transparent'
            : 'border-[#E6D6B8] bg-white'
      } ${
        timeline
          ? "before:absolute before:-left-[35px] before:top-4 before:h-3.5 before:w-3.5 before:rounded-full before:border-2 before:border-[#C9A66B] before:bg-[#FBF6EE] before:content-['']"
          : ''
      } ${flash ? 'shadow-[0_0_0_3px_rgba(201,166,107,0.55)]' : ''}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <p className={`max-w-[36rem] ${timeline ? 'text-[16px]' : 'text-[18px]'} leading-relaxed`}>
          {item.text}
          {item.value && <span className="font-semibold">: {item.value}</span>}
        </p>
        <SourceBadge source={item.source} />
      </div>

      {isUnknown && !editing && (
        <div className={`${timeline ? 'mt-2' : 'mt-4'} flex flex-wrap items-center gap-x-4 gap-y-2`}>
          <button type="button" className={btnQuiet} onClick={() => setEditing(true)}>
            I remember this
          </button>
          <span className="text-[16px] text-[#6B5A52]">
            STILL won&rsquo;t guess this. Leave it blank if you&rsquo;re not sure.
          </span>
        </div>
      )}

      {isUnknown && editing && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label={`What do you remember about: ${item.text}?`}
            placeholder="In your own words"
            className="min-w-[14rem] flex-1 rounded-lg border border-[#D9C7A3] bg-[#FFFDF8] px-4 py-2.5 text-[17px] focus:outline-none focus:ring-2 focus:ring-[#C9A66B]"
          />
          <button
            type="button"
            className={btnQuiet}
            disabled={!draft.trim()}
            onClick={() => {
              onConfirm(draft.trim())
              setEditing(false)
              setDraft('')
            }}
          >
            Save
          </button>
          <button
            type="button"
            className="px-2 text-[16px] text-[#6B5A52] underline underline-offset-4"
            onClick={() => {
              setEditing(false)
              setDraft('')
            }}
          >
            Cancel
          </button>
        </div>
      )}

      {isAi && (
        <div className={`${timeline ? 'mt-2' : 'mt-4'}`}>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              className="text-[16px] font-medium text-[#41545F] underline underline-offset-4"
              aria-expanded={whyOpen}
              onClick={() => setWhyOpen((v) => !v)}
            >
              {whyOpen ? 'Hide why' : 'Why this?'}
            </button>
            {item.kept ? (
              <span className="text-[16px] font-medium text-[#5E4A1A]">Kept</span>
            ) : (
              <button type="button" className={btnQuiet} onClick={onKeep}>
                Keep
              </button>
            )}
            <button
              type="button"
              className="text-[16px] text-[#6B5A52] underline underline-offset-4"
              onClick={onRemove}
            >
              Remove
            </button>
          </div>
          {whyOpen && item.reason && (
            <p className="mt-3 rounded-xl bg-[#EEF2F4] px-4 py-3 text-[16px] leading-relaxed text-[#3A4C57]">
              {item.reason}
            </p>
          )}
        </div>
      )}
    </li>
  )
}

/* ---------- Page ---------- */
export function Plan() {
  const navigate = useNavigate()
  const [memory, setMemory] = useState<StoredMemory | null>(null)
  const [plan, setPlan] = useState<PlanData | null>(null)
  const [stage, setStage] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  const [approved, setApproved] = useState(false)
  const [note, setNote] = useState('')
  const [savedNew, setSavedNew] = useState(false)
  const [flashId, setFlashId] = useState<string | null>(null)
  const [shownPct, setShownPct] = useState(0)

  /* Load the latest memory and ask for a plan */
  useEffect(() => {
    const mem = loadLatestMemory()
    if (!mem) {
      navigate('/preserve', { replace: true })
      return
    }
    if (mem.choice !== 'continue' && mem.choice !== 'adapt') {
      navigate('/choose', { replace: true })
      return
    }
    setMemory(mem)
    setFailed(false)
    setPlan(null)
    setStage(0)
    let cancelled = false
    generatePlan(mem, mem.choice, mem.adaptNotes ?? '')
      .then((p) => {
        if (!cancelled) setPlan(p)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [navigate, attempt])

  /* Staged loading messages */
  useEffect(() => {
    if (plan || failed) return
    const id = setInterval(() => setStage((s) => Math.min(s + 1, 2)), 1200)
    return () => clearInterval(id)
  }, [plan, failed])

  /* Live counts, so the insight updates as the user fills in what they remember */
  const stats = useMemo(() => {
    if (!plan) return { yours: 0, unknown: 0, suggested: 0 }
    const all: PlanItem[] = [...plan.ingredients, ...plan.steps]
    return {
      yours: all.filter((i) => i.source === 'from_memory').length,
      unknown: all.filter((i) => i.source === 'unknown').length,
      suggested: all.filter((i) => i.source === 'ai_suggestion').length,
    }
  }, [plan])

  const total = stats.yours + stats.unknown + stats.suggested
  const pct = total ? Math.round((stats.yours / total) * 100) : 0

  useEffect(() => {
    const t = setTimeout(() => setShownPct(pct), 80)
    return () => clearTimeout(t)
  }, [pct])

  const stepGroups = useMemo(() => {
    const map = new Map<string, PlanStep[]>()
    plan?.steps.forEach((s) => map.set(s.when, [...(map.get(s.when) ?? []), s]))
    return [...map.entries()]
  }, [plan])

  function flash(id: string) {
    setFlashId(id)
    setTimeout(() => setFlashId((cur) => (cur === id ? null : cur)), 1400)
  }

  function patchItem(list: 'ingredients' | 'steps', id: string, patch: Partial<PlanItem> | null) {
    setPlan((p) => {
      if (!p) return p
      const next = (p[list] as PlanItem[]).flatMap<PlanItem>((it) => {
        if (it.id !== id) return [it]
        return patch === null ? [] : [{ ...it, ...patch }]
      })
      return { ...p, [list]: next } as PlanData
    })
  }

  function rowProps(list: 'ingredients' | 'steps', item: PlanItem) {
    return {
      item,
      flash: flashId === item.id,
      onConfirm: (value: string) => {
        patchItem(list, item.id, { source: 'from_memory', value, reason: undefined })
        flash(item.id)
      },
      onRemove: () => patchItem(list, item.id, null),
      onKeep: () => {
        patchItem(list, item.id, { kept: true })
        flash(item.id)
      },
    }
  }

  const chosenCount = plan ? plan.tasks.filter((t) => checked[t.id]).length : 0

  function approve() {
    if (!plan || chosenCount === 0 || approved) return
    const now = new Date().toISOString()
    const existing = readJson<unknown[]>('still_tasks', [])
    const added = plan.tasks
      .filter((t) => checked[t.id])
      .map((t) => ({
        id: `${plan.memoryId}-${t.id}`,
        memoryId: plan.memoryId,
        text: t.text,
        done: false,
        createdAt: now,
      }))
    writeJson('still_tasks', [...existing, ...added])
    setApproved(true)
  }

  function saveNewMemory() {
    if (!memory || savedNew) return
    const details: Detail[] = [{ text: 'You made it again', source: 'from_memory' }]
    if (note.trim()) details.push({ text: note.trim(), source: 'from_memory' })
    const created: StoredMemory = {
      id: `mem-${Date.now()}`,
      createdAt: new Date().toISOString(),
      tradition: memory.tradition,
      occasion: memory.occasion ?? null,
      associated_person: memory.associated_person ?? null,
      known_details: details,
      missing_details: [],
    }
    writeJson('still_memories', [...readJson<StoredMemory[]>('still_memories', []), created])
    setSavedNew(true)
  }

  if (!memory) return null

  const stages = [
    'Reading your memory',
    'Separating what you said from what is missing',
    'Drafting a gentle plan, with every suggestion labelled',
  ]

  const heroChips = [
    memory.occasion ? memory.occasion : null,
    memory.associated_person ? `With ${memory.associated_person}` : null,
    memory.adaptNotes && memory.choice === 'adapt' ? `Adapting: ${memory.adaptNotes}` : null,
  ].filter((c): c is string => Boolean(c))

  return (
    <main
      className="min-h-screen bg-[#FBF6EE] text-[#3B2F2A]"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <style>{STYLES}</style>

      <header className="border-b border-[#E9DCC3]">
        <div className="mx-auto max-w-[1320px] px-6 py-5 sm:px-10">
          <Link to="/" className="text-[30px] font-bold" style={heading} aria-label="STILL home">
            STILL<span className="text-[#9B3D4A]">.</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1320px] px-6 pb-20 pt-6 sm:px-10 sm:pt-8">
        <Trail />

        {/* ---------- Plan hero ---------- */}
        <section
          aria-label="Plan overview"
          className="plan-reveal grid grid-cols-1 items-center gap-7 lg:min-h-[380px] lg:grid-cols-[minmax(0,1.38fr)_minmax(0,1fr)] lg:gap-10"
        >
          <figure className="order-1 relative h-[180px] overflow-hidden rounded-3xl bg-[#E9DCC3] shadow-lg sm:h-[240px] lg:order-2 lg:h-[380px]">
            {PLAN_IMAGE ? (
              <img
                src={PLAN_IMAGE}
                alt="Wooden bowls of almonds, a wooden plate and a small spoon laid out on a table"
                loading="eager"
                fetchPriority="high"
                className="h-full w-full object-cover"
                style={{
                  filter: 'sepia(0.35) saturate(1.1) brightness(1.12)',
                  transform: 'scale(1.3)',
                  transformOrigin: '75% 15%',
                }}
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#D9C7A3] to-[#8FA3B0]" />
            )}
            <div className="absolute inset-0 bg-[#C9A66B]/30 mix-blend-soft-light" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#3B2F2A]/75 via-transparent to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 p-5 text-[15px] leading-relaxed text-[#FBF6EE] sm:p-7">
              Suggestions are samples in this build. Nothing becomes yours until you say so.
            </figcaption>
          </figure>

          <div className="order-2 py-2 lg:order-1">
            <h1 className="text-[44px] leading-[1.08] sm:text-[56px]" style={heading}>
              Your gentle plan
            </h1>
            {plan && <p className="mt-4 text-[21px] text-[#6B5A52] sm:text-[23px]">{plan.title}</p>}
            {heroChips.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2.5">
                {heroChips.map((c) => (
                  <li
                    key={c}
                    className="rounded-full border border-[#C9A66B]/60 bg-white/70 px-4 py-2 text-[16px] text-[#3B2F2A]"
                  >
                    {c}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 text-[18px] italic text-[#6B5A52]" style={heading}>
              Take it one gentle step at a time.
            </p>
            {plan && (
              <nav aria-label="Plan sections" className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
                <a className="text-[16px] font-medium text-[#6B5A52] underline decoration-[#C9A66B] underline-offset-4 hover:text-[#9B3D4A]" href="#ing-title">
                  Ingredients
                </a>
                <a className="text-[16px] font-medium text-[#6B5A52] underline decoration-[#C9A66B] underline-offset-4 hover:text-[#9B3D4A]" href="#steps-title">
                  Steps
                </a>
                <a className="text-[16px] font-medium text-[#6B5A52] underline decoration-[#C9A66B] underline-offset-4 hover:text-[#9B3D4A]" href="#tasks-title">
                  Checklist
                </a>
              </nav>
            )}
          </div>

        </section>

        {/* ---------- Loading ---------- */}
        {!plan && !failed && (
          <div className="plan-reveal flex min-h-[460px] w-full flex-col items-center justify-center py-24 text-center" role="status" aria-live="polite">
            <div className="relative mx-auto mb-10 h-24 w-24">
              <div className="still-glow absolute inset-0 rounded-full bg-[#C9A66B]/40 blur-xl" />
              <div className="absolute inset-6 rounded-full bg-[#C9A66B]" />
            </div>
            <ul className="mx-auto w-full max-w-lg space-y-4 text-left text-[18px]">
              {stages.map((s, i) => (
                <li key={s} className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className={`mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[15px] ${
                      i < stage
                        ? 'bg-[#C9A66B] text-[#3B2F2A]'
                        : i === stage
                          ? 'still-glow border border-[#C9A66B]'
                          : 'border border-[#D9C7A3]'
                    }`}
                  >
                    {i < stage ? '✓' : ''}
                  </span>
                  <span className={i > stage ? 'text-[#9C8B80]' : ''}>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* ---------- Error ---------- */}
        {failed && (
          <div className="plan-reveal flex min-h-[460px] w-full flex-col items-center justify-center py-24 text-center" role="alert">
            <h2 className="text-[32px]" style={heading}>
              We couldn&rsquo;t build the plan
            </h2>
            <p className="mt-3 text-[18px] text-[#6B5A52]">
              Your memory is safe and nothing was changed. Try again in a moment.
            </p>
            <button type="button" className={`${btnPrimary} mt-7`} onClick={() => setAttempt((a) => a + 1)}>
              Try again
            </button>
          </div>
        )}

        {/* ---------- Plan ---------- */}
        {plan && (
          <>
            <section
              aria-labelledby="insight-title"
              className="plan-reveal mt-12 rounded-3xl bg-[#3B2F2A] p-8 text-[#FBF6EE] shadow-xl sm:p-10 lg:p-12"
            >
              <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="still-glow flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#C9A66B] text-[22px] text-[#3B2F2A]"
                  >
                    ✦
                  </span>
                  <h2 id="insight-title" className="text-[30px] leading-tight sm:text-[34px]" style={heading}>
                    What STILL noticed
                  </h2>
                </div>
                <p className="w-fit rounded-full border border-[#C9A66B]/50 bg-[#4A3D36] px-5 py-3 text-[15px] text-[#F0E4D2]">
                  Sample suggestions. You decide what stays.
                </p>
              </header>

              <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.9fr_1.15fr]">
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[20px] font-medium">
                      {stats.yours} of {total} details are yours
                    </p>
                    <p className="text-[16px] text-[#D9CBB8]">{pct}%</p>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    aria-label="Share of details that come from your memory"
                    className="mt-4 h-3 overflow-hidden rounded-full bg-[#5A4A42]"
                  >
                    <div
                      className="still-meter h-full rounded-full bg-[#C9A66B] transition-[width] duration-700 ease-out"
                      style={{ width: `${shownPct}%` }}
                    />
                  </div>
                  <p className="mt-5 text-[16px] leading-relaxed text-[#D9CBB8]">
                    {stats.unknown > 0
                      ? `${plural(stats.unknown, 'detail')} still unknown. STILL left them open instead of guessing.`
                      : 'Every detail is now yours. Nothing was guessed.'}
                  </p>
                </div>

                <ul className="grid gap-3 border-t border-[#75675F] pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <li className="rounded-2xl bg-[#4A3D36] p-5">
                    <span className="mb-1.5 flex items-center gap-2.5 text-[18px] font-semibold">
                      <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full bg-[#C9A66B]" />
                      {stats.yours} yours
                    </span>
                    <span className="text-[15px] text-[#D9CBB8]">Kept exactly as you said them.</span>
                  </li>
                  <li className="rounded-2xl bg-[#4A3D36] p-5">
                    <span className="mb-1.5 flex items-center gap-2.5 text-[18px] font-semibold">
                      <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full bg-[#8FA3B0]" />
                      {stats.suggested} suggested
                    </span>
                    <span className="text-[15px] text-[#D9CBB8]">Each one is marked and explained.</span>
                  </li>
                  <li className="rounded-2xl bg-[#4A3D36] p-5">
                    <span className="mb-1.5 flex items-center gap-2.5 text-[18px] font-semibold">
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-3 rounded-full border border-dashed border-[#D9CBB8]"
                      />
                      {stats.unknown} unknown
                    </span>
                    <span className="text-[15px] text-[#D9CBB8]">Left blank. A guess wouldn&rsquo;t be their recipe.</span>
                  </li>
                </ul>

                <div className="border-t border-[#75675F] pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <h3 className="text-[23px]" style={heading}>
                    Questions that might help you remember
                  </h3>
                  <ul className="mt-5 space-y-4 text-[16px] leading-relaxed text-[#E8DFCE]">
                    {plan.questions.map((q) => (
                      <li key={q} className="flex gap-3">
                        <span aria-hidden="true" className="text-[#C9A66B]">
                          ?
                        </span>
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <div className="mt-14 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div className="min-w-0 space-y-14 lg:space-y-16">
                {plan.mode === 'adapt' && plan.changes && (
                  <Section
                    id="adapt-title"
                    title="Your adaptation"
                    intro="Every change is marked, so you can always see what was originally remembered."
                    delay={0}
                  >
                    <div className="grid items-stretch gap-5 md:grid-cols-2">
                      <div className="h-full rounded-2xl border border-[#E6D6B8] bg-white p-7 shadow-md">
                        <h3 className="text-[24px]" style={heading}>
                          As remembered
                        </h3>
                        <ul className="mt-5 space-y-4 text-[17px] leading-relaxed">
                          {plan.changes.map((c) => (
                            <li key={c.original}>{c.original}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="h-full rounded-2xl border border-[#C9A66B] bg-[#FBF3DF] p-7 shadow-md">
                        <h3 className="text-[24px]" style={heading}>
                          Your version
                        </h3>
                        <ul className="mt-5 space-y-5 text-[17px] leading-relaxed">
                          {plan.changes.map((c) => (
                            <li key={c.adapted}>
                              <span className="mb-2 inline-block rounded-md bg-[#E3EAEE] px-3 py-1 text-[15px] font-medium capitalize text-[#3A4C57]">
                                {c.kind}
                              </span>
                              <p>{c.adapted}</p>
                              <p className="mt-2 text-[16px] text-[#6B5A52]">{c.reason}</p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Section>
                )}

                <Section
                  id="ing-title"
                  title="What you’ll need"
                  intro="Gold items are yours. Blue ones are ideas you can keep or remove. Dashed ones are still open."
                  delay={plan.mode === 'adapt' && plan.changes ? 120 : 0}
                >
                  <ul className="grid items-stretch gap-5 md:grid-cols-2">
                    {plan.ingredients.map((it) => (
                      <ItemRow key={it.id} {...rowProps('ingredients', it)} />
                    ))}
                  </ul>
                </Section>

                <Section
                  id="steps-title"
                  title="How it comes together"
                  intro="Steps are grouped by when they happen, so nothing has to be done all at once."
                  delay={plan.mode === 'adapt' && plan.changes ? 240 : 120}
                  compact
                >
                  <div className="space-y-5">
                    {stepGroups.map(([when, items]) => (
                      <div key={when}>
                        <h3 className="text-[21px]" style={heading}>
                          {when}
                        </h3>
                        <ol className="ml-2 mt-3 space-y-2 border-l-2 border-[#C9A66B] pl-8">
                          {items.map((it) => (
                            <ItemRow key={it.id} {...rowProps('steps', it)} timeline />
                          ))}
                        </ol>
                      </div>
                    ))}
                  </div>
                </Section>
              </div>

              <aside className="self-start lg:sticky lg:top-6">
                <section
                  aria-labelledby="tasks-title"
                  className="rounded-3xl border border-[#E6D6B8] bg-white p-7 shadow-lg sm:p-8"
                >
                  <h2 id="tasks-title" className="text-[30px] leading-tight sm:text-[32px]" style={heading}>
                    Your checklist
                  </h2>
                  <p className="mt-3 text-[17px] leading-relaxed text-[#6B5A52]">
                    Tick what you’d like to do.
                  </p>
                  <ul className="mt-7 space-y-2">
                    {plan.tasks.map((t) => (
                      <li key={t.id}>
                        <label className="flex cursor-pointer items-start gap-4 rounded-xl px-3 py-3 text-[18px] hover:bg-[#FBF6EE]">
                          <input
                            type="checkbox"
                            className="mt-1.5 h-5 w-5 shrink-0 accent-[#9B3D4A]"
                            checked={!!checked[t.id]}
                            disabled={approved}
                            onChange={(e) => setChecked((c) => ({ ...c, [t.id]: e.target.checked }))}
                          />
                          <span>{t.text}</span>
                        </label>
                      </li>
                    ))}
                  </ul>

                  {!approved ? (
                    <div className="mt-7 flex flex-col items-start gap-4">
                      <button type="button" className={btnPrimary} disabled={chosenCount === 0} onClick={approve}>
                        Approve and save tasks
                      </button>
                      <span className="text-[16px] text-[#6B5A52]">
                        {chosenCount === 0
                          ? 'Tick at least one task to approve.'
                          : `${plural(chosenCount, 'task')} selected.`}
                      </span>
                    </div>
                  ) : (
                    <p className="mt-7 rounded-xl bg-[#F3E6C8] px-5 py-4 text-[18px] text-[#5E4A1A]" role="status">
                      Saved {plural(chosenCount, 'task')}. Take your time with them.
                    </p>
                  )}
                  <p className="mt-7 border-t border-[#E6D6B8] pt-5 text-[15px] leading-relaxed text-[#6B5A52]">
                    Nothing is created until you approve.
                  </p>
                </section>
              </aside>
            </div>

            {approved && (
              <Section id="close-title" title="How did it go?" delay={360}>
                <div className="rounded-3xl border border-[#E6D6B8] bg-white p-7 shadow-lg sm:p-9">
                  {!savedNew ? (
                    <div>
                      <label htmlFor="how-it-went" className="text-[18px] text-[#6B5A52]">
                        Add a few words, and keep this as a new memory.
                      </label>
                      <textarea
                        id="how-it-went"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        rows={5}
                        className="mt-4 w-full rounded-2xl border border-[#D9C7A3] bg-[#FFFDF8] p-6 text-[18px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#C9A66B]"
                      />
                      <button type="button" className={`${btnPrimary} mt-6`} onClick={saveNewMemory}>
                        Save as a new memory
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#F3E6C8] px-6 py-5 text-[18px] text-[#5E4A1A]" role="status">
                      <p className="font-semibold">Kept safely.</p>
                      <Link to="/" className="mt-2 inline-block underline underline-offset-4">
                        Back to STILL
                      </Link>
                      <Link to="/memories" className="ml-5 mt-2 inline-block underline underline-offset-4">
                        My memories
                      </Link>
                    </div>
                  )}
                </div>
              </Section>
            )}

            <div className="mt-10">
              <Link to="/choose" className="text-[17px] text-[#6B5A52] underline underline-offset-4">
                Back to choose
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  )
}

export default Plan