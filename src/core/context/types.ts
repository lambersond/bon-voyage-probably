import type { GameEvent, GameState, IncidentId, Quality } from '../types'

export type UrgentKind = 'toilet' | 'muster' | 'wave' | 'fee'

export interface Scheduled {
  id: IncidentId
  from: number
  to: number
}

export interface Queued {
  scene?: { id: string; arg: string }
  text?: { speaker?: string; pages: string[] }
}

/** Something that somebody would like done. The texts are in core/favors. */
export interface Favor {
  id: string
  /** What is still missing. Once nothing is, it is done. */
  wants: Quality[]
  /** Whether the player has heard of it, so that it is on the list. */
  isKnown: boolean
  /** Where it is: what was lost, what is broken, or whoever asks. */
  roomId: string
  /** What the lost keys open. */
  cabinId?: string
}

/** Something that leads below deck, in steps. The texts are in core/favors. */
export interface Errand {
  id: string
  /** How many of its steps are done. */
  step: number
  /** Whether the player has heard of it, so that it is on the list. */
  isKnown: boolean
  /** The thing that one of the steps is about. */
  propId?: string
}

/**
 * GameState.sys. Plain JSON. Arrays inside are replaced, never changed in
 * place, so a shallow copy per step is enough.
 */
export interface Sys {
  rng: number
  /** Steps taken since walking last cost a minute. */
  stride: number
  /** Tenths carried over between minutes. */
  thirst: number
  hurt: number
  heal: number
  /** Parts of a point of suspicion, carried over in the same way. */
  noticed: number
  /** Contact with norovirus in tenths of a percent. 1000 means infected. */
  germs: number
  cleanUntil: number
  noroAt: number
  noroUntil: number
  noroDone: boolean
  foodAt: number
  foodUntil: number
  dashAt: number
  darkUntil: number
  urgent?: { kind: UrgentKind; until: number }
  sched: Scheduled[]
  favors: Favor[]
  errands: Errand[]
  followUps: { id: string; at: number }[]
  lastIncident: number
  seen: IncidentId[]
  heard: Record<string, number[]>
  met: string[]
  flags: Record<string, number>
  scene?: { id: string; arg: string }
  queue: Queued[]
  awards: string[]
}

/** What needs the whole game to be known. Only `engine` puts it together. */
export interface Rulebook {
  scenes: Record<string, SceneFn>
  /** What happens when a countdown reaches zero. */
  timeUp: Record<UrgentKind, (c: Ctx) => void>
}

/** One step in progress: a private copy of the state plus its events. */
export interface Ctx {
  s: GameState
  y: Sys
  ev: GameEvent[]
  book: Rulebook
}

export interface SceneChoice {
  label: string
  hint?: string
  disabled?: boolean
  run: (c: Ctx) => void
}

/** Built again when a choice is made, so it must only read the state. */
export interface Scene {
  speaker?: string
  pages: string[]
  choices: SceneChoice[]
  incident?: IncidentId
}

export type SceneFn = (c: Ctx, arg: string) => Scene
