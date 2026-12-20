// src/services/generatePlan.ts
// MOCK. This is the ONLY function that will later be replaced by a real API call
// (POST /plan on the backend). Keep the Plan type stable and the page will not change.

export type DetailSource = 'from_memory' | 'ai_suggestion' | 'unknown'

export interface Detail {
  text: string
  source: DetailSource
}

export interface StoredMemory {
  id: string
  createdAt?: string
  tradition: string
  occasion?: string | null
  associated_person?: string | null
  known_details: Detail[]
  missing_details: Detail[]
  choice?: 'preserve' | 'continue' | 'adapt'
  adaptNotes?: string
}

export interface PlanItem {
  id: string
  text: string
  source: DetailSource
  /** Why the AI suggested this. Only present for ai_suggestion items. */
  reason?: string
  /** What the user typed when they filled in an unknown item. */
  value?: string
  /** True once the user chose to keep an AI suggestion. */
  kept?: boolean
}

export interface PlanStep extends PlanItem {
  when: string
}

export interface PlanTask {
  id: string
  text: string
}

export interface PlanChange {
  original: string
  adapted: string
  reason: string
  kind: 'replaced' | 'added' | 'removed'
}

export interface Plan {
  memoryId: string
  mode: 'continue' | 'adapt'
  title: string
  /** Gentle questions that might help the user remember. They never contain guesses. */
  questions: string[]
  ingredients: PlanItem[]
  steps: PlanStep[]
  tasks: PlanTask[]
  changes?: PlanChange[]
}

const DEFAULT_UNKNOWNS = ['Ingredient quantities', 'Baking temperature', 'Baking time']

function buildChanges(notes: string): PlanChange[] {
  const n = notes.toLowerCase()
  const changes: PlanChange[] = []

  if (n.includes('eggless') || n.includes('egg-free') || n.includes('egg free')) {
    changes.push({
      original: 'Eggs (not recorded)',
      adapted: 'An egg-free binder, such as mashed banana or yoghurt (suggested)',
      reason: 'You asked for an eggless version.',
      kind: 'replaced',
    })
  }
  if (n.includes('vegan')) {
    changes.push({
      original: 'Dairy and eggs (not recorded)',
      adapted: 'Plant-based butter and milk (suggested)',
      reason: 'You asked for a vegan version.',
      kind: 'replaced',
    })
  }
  if (n.includes('smaller') || n.includes('one person')) {
    changes.push({
      original: 'Original size (not recorded)',
      adapted: 'A small loaf-sized portion (suggested)',
      reason: 'You asked for a smaller portion.',
      kind: 'replaced',
    })
  }
  if (n.includes('sugar')) {
    changes.push({
      original: 'Sweetness (not recorded)',
      adapted: 'Less added sugar, letting the soaked fruit carry the sweetness (suggested)',
      reason: 'You asked for less sugar.',
      kind: 'replaced',
    })
  }
  if (n.includes('gluten')) {
    changes.push({
      original: 'Flour (not recorded)',
      adapted: 'A gluten-free flour blend (suggested)',
      reason: 'You asked for a gluten-free version.',
      kind: 'replaced',
    })
  }
  if (changes.length === 0) {
    changes.push({
      original: 'As you remembered it',
      adapted: adaptNotesFallback(notes),
      reason: 'Your own note.',
      kind: 'added',
    })
  }
  return changes
}

function adaptNotesFallback(notes: string): string {
  const trimmed = notes.trim()
  return trimmed ? `Adjusted to your note: ${trimmed}` : 'Adjusted to your preferences'
}

export async function generatePlan(
  memory: StoredMemory,
  choice: 'continue' | 'adapt',
  adaptNotes = '',
): Promise<Plan> {
  // Simulates AI time so the staged loading screen is visible.
  await new Promise((resolve) => setTimeout(resolve, 3600))

  const known = (memory.known_details ?? []).map<PlanItem>((d, i) => ({
    id: `k${i}`,
    text: d.text,
    source: 'from_memory',
  }))
  const knownContains = (...keywords: string[]) =>
    known.some(({ text }) => keywords.some((keyword) => text.toLowerCase().includes(keyword)))
  const commonStepReason = 'A common step in this kind of tradition. Keep it only if it feels right.'
  const rememberedSoaking = knownContains('soak')
  const rememberedZest = knownContains('zest', 'orange')

  const missing = (memory.missing_details ?? []).map((d) => d.text)
  for (const label of DEFAULT_UNKNOWNS) {
    const already = missing.some((m) => m.toLowerCase().includes(label.toLowerCase().split(' ')[1] ?? label))
    if (!already) missing.push(label)
  }
  const unknownItems = missing.map<PlanItem>((text, i) => ({
    id: `u${i}`,
    text,
    source: 'unknown', // never auto-filled, and never given a number
  }))

  const suggestions: PlanItem[] = [
    {
      id: 's1',
      text: 'A pinch of warm spice, such as cinnamon or nutmeg',
      source: 'ai_suggestion',
      reason: 'Common in Christmas fruit cakes. You did not mention it, so treat it as an idea, not as her recipe.',
    },
  ]

  const steps: PlanStep[] = [
    {
      id: 'st1',
      when: 'The day before',
      text: 'Soak the fruits beforehand',
      source: rememberedSoaking ? 'from_memory' : 'ai_suggestion',
      ...(rememberedSoaking ? {} : { reason: commonStepReason }),
    },
    {
      id: 'st2',
      when: 'The day before',
      text: 'Leave the fruits to soak overnight',
      source: 'ai_suggestion',
      reason: rememberedSoaking
        ? 'You mentioned soaking the fruit; overnight is only one possibility.'
        : commonStepReason,
    },
    {
      id: 'st3',
      when: 'On the day',
      text: 'Add the orange zest',
      source: rememberedZest ? 'from_memory' : 'ai_suggestion',
      ...(rememberedZest ? {} : { reason: commonStepReason }),
    },
    {
      id: 'st4',
      when: 'On the day',
      text: 'Bake slowly and check with a skewer',
      source: 'ai_suggestion',
      reason: 'Fruit cakes usually bake low and slow. A skewer check works whatever the exact time turns out to be.',
    },
    {
      id: 'st5',
      when: 'On the day',
      text: 'Oven temperature and baking time',
      source: 'unknown',
    },
    {
      id: 'st6',
      when: 'On the day',
      text: 'Let the cake cool fully before cutting',
      source: 'ai_suggestion',
      reason: 'Fruit cakes cut more cleanly once cool.',
    },
  ]

  const plan: Plan = {
    memoryId: memory.id,
    mode: choice,
    title: choice === 'adapt' ? `Your version of ${memory.tradition}` : memory.tradition,
    questions: [
      'Do you remember roughly how long it stayed in the oven?',
      'Was it a large cake for everyone, or a small one?',
      'Did she keep the recipe anywhere, such as a notebook or a card?',
    ],
    ingredients: [...known, ...suggestions, ...unknownItems],
    steps,
    tasks: [
      { id: 't1', text: 'Soak the fruits the day before' },
      { id: 't2', text: 'Zest the orange' },
      { id: 't3', text: 'Ask a relative whether they remember the quantities' },
      { id: 't4', text: 'Bake slowly and check with a skewer' },
      { id: 't5', text: 'Let the cake cool fully' },
    ],
  }

  if (choice === 'adapt') {
    plan.changes = buildChanges(adaptNotes)
  }
  return plan
}