import { PACES, STANDARD_PACE } from '@/core'
import type { SavedVoyage } from '../session'
import type { Settings, UnsentVoyage } from './types'

const SAVE = 'bvp:voyage'
const UNSENT = 'bvp:unsent'
const SETTINGS = 'bvp:settings'
const MAX_UNSENT = 20

/** Storage can be blocked or full. Then things last until the tab closes. */
const memory = new Map<string, string>()

const read = (key: string): unknown => {
  try {
    const text = memory.get(key) ?? localStorage.getItem(key)
    return text ? JSON.parse(text) : undefined
  } catch {
    // Blocked, or not ours. Either way there is nothing to load.
    return
  }
}

const write = (key: string, value: unknown) => {
  const text = JSON.stringify(value)
  try {
    localStorage.setItem(key, text)
    memory.delete(key)
  } catch {
    memory.set(key, text)
  }
}

const remove = (key: string) => {
  memory.delete(key)
  try {
    localStorage.removeItem(key)
  } catch {
    // Blocked, so it was never stored.
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isVoyage = (value: unknown): value is SavedVoyage =>
  isRecord(value) &&
  (value.runId === undefined || typeof value.runId === 'string') &&
  typeof value.seed === 'string' &&
  (value.mode === 'daily' || value.mode === 'free') &&
  typeof value.date === 'string' &&
  (value.startedAt === undefined || typeof value.startedAt === 'number') &&
  (value.outdated === undefined || typeof value.outdated === 'boolean') &&
  typeof value.rulesVersion === 'number' &&
  typeof value.log === 'string'

const isUnsent = (value: unknown): value is UnsentVoyage =>
  isVoyage(value) &&
  'id' in value &&
  typeof value.id === 'string' &&
  'ship' in value &&
  typeof value.ship === 'string' &&
  'result' in value &&
  isRecord(value.result) &&
  typeof value.result.score === 'number'

export const loadVoyage = (): SavedVoyage | undefined => {
  const saved = read(SAVE)
  return isVoyage(saved) ? saved : undefined
}
export const saveVoyage = (voyage: SavedVoyage) => write(SAVE, voyage)
export const clearVoyage = () => remove(SAVE)

export const loadUnsent = (): UnsentVoyage[] => {
  const saved = read(UNSENT)
  return Array.isArray(saved) ? saved.filter(voyage => isUnsent(voyage)) : []
}

export const putUnsent = (voyage: UnsentVoyage) =>
  write(
    UNSENT,
    [...loadUnsent().filter(v => v.id !== voyage.id), voyage].slice(
      -MAX_UNSENT,
    ),
  )

export const dropUnsent = (id: string) => {
  const rest = loadUnsent().filter(v => v.id !== id)
  if (rest.length > 0) write(UNSENT, rest)
  else remove(UNSENT)
}
export const clearUnsent = () => remove(UNSENT)

export const loadSettings = (): Settings => {
  const saved = read(SETTINGS)
  const { brisk, pace, taught, tips } = isRecord(saved) ? saved : {}
  return {
    brisk: brisk === true,
    pace: PACES.find(steps => steps === pace) ?? STANDARD_PACE,
    taught: taught === true,
    tips: Array.isArray(tips)
      ? tips.filter(tip => typeof tip === 'string')
      : [],
  }
}
export const saveSettings = (changes: Partial<Settings>) =>
  write(SETTINGS, { ...loadSettings(), ...changes })
