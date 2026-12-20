import type { DetailSource } from './memory'

export type { DetailSource }

export interface PlanItem {
  id: string
  text: string
  source: DetailSource
  value?: string
}

export interface PlanTask {
  id: string
  text: string
  done: boolean
}

export interface PlanChange {
  original: string
  adapted: string
  reason: string
}

export interface Plan {
  memoryId: string
  mode: 'continue' | 'adapt'
  title: string
  ingredients: PlanItem[]
  steps: PlanItem[]
  tasks: PlanTask[]
  changes?: PlanChange[]
}

export interface SavedTaskList {
  memoryId: string
  tasks: PlanTask[]
  savedAt: string
}
