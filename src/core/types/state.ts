import type { ItemId } from './item'
import type { RunResult } from './result'
import type { Dir, Ship, Spot } from './ship'

/** 0-100 each, except money (whole dollars, may go negative). */
export interface Stats {
  health: number
  hydration: number
  suspicion: number
  money: number
}

/** What something does for the player, and what it takes. */
export interface Remedy {
  minutes: number
  cost?: number
  health?: number
  water?: number
}

export type IncidentId =
  | 'sickCabinMate'
  | 'publicVomiting'
  | 'dodgyShrimp'
  | 'toiletDash'
  | 'deckChairWar'
  | 'powerLoss'
  | 'billUnderDoor'
  | 'wrongDoor'
  | 'towelAnimals'
  | 'railingSelfie'
  | 'rogueWave'
  | 'iceberg'
  | 'unsinkable'
  | 'zombies'

/** Things done to a player over time. Rules live in core/minute. */
export type ConditionId =
  | 'norovirus'
  | 'foodPoisoning'
  | 'urgent'
  | 'dark'
  /** By a zombie, or by the shrimp. The player is starting to like it here. */
  | 'bitten'

export interface GoalView {
  id: string
  label: string
  /** Where to go, in player words, e.g. "Encore Hall, by 3:00 PM" */
  hint: string
  status: 'open' | 'done' | 'missed'
  /** When it can be started, in minutes since midnight. */
  opensAt: number
  points: number
}

export interface DialogueView {
  speaker?: string
  /** Each string is one page. Plain ASCII, at most 140 characters. */
  pages: string[]
  page: number
  /** Shown on the last page. Empty means "press to continue". */
  choices: { label: string; hint?: string; disabled?: boolean }[]
  incident?: IncidentId
}

/** A countdown the player can see, e.g. reach the toilet or the muster station. */
export interface UrgentView {
  label: string
  minutesLeft: number
  /** Where to go. Nothing while the player is safe where they are. */
  target?: Spot
}

/** What a player can settle down to, by the thing it is done on. */
export type PastimeId = 'railing' | 'swim' | 'poolside' | 'deckChair' | 'chair'

/**
 * Something the player does until they get up, or until they leave the water.
 * Each `wait` is one minute of it. Whoever draws the game is meant to send one
 * every second.
 */
export interface PastimeView {
  id: PastimeId
  /** What the player is doing, e.g. "Swimming". */
  label: string
  /** How to put an end to it, e.g. "Get up". A swimmer is free to move. */
  stop?: string
  /** The tile it is done on: the chair, the railing or the water. */
  at: Spot
  minutes: number
  /** Minutes so far and in all, if it counts for a goal right now. */
  goal?: { done: number; of: number }
}

/** How closely the crew watches the player somewhere. */
export interface Watch {
  /** Minutes in which suspicion grows by one. 0 where nobody minds a guest. */
  every: number
  /** Why nobody notices a guest where none should be. */
  blind?: 'dark' | 'laundry' | 'friends' | 'sticker'
}

/** What the renderer and UI may read. Internal fields go in `sys`. */
export interface GameState {
  rulesVersion: number
  seed: string
  ship: Ship
  phase: 'explore' | 'dialogue' | 'ended'
  /** Minutes since midnight. The day runs 8:00 (480) to 24:00 (1440). */
  clock: number
  /** Steps that take one minute. */
  pace: number
  player: { x: number; y: number; facing: Dir }
  stats: Stats
  /** Ship-wide share of passengers ill, 0-100. "Code Red" from 3. */
  outbreak: number
  conditions: ConditionId[]
  /** What the player carries, one of each, in the order they got it. */
  bag: ItemId[]
  goals: GoalView[]
  dialogue?: DialogueView
  urgent?: UrgentView
  /** Only while the player is free to act. */
  pastime?: PastimeView
  result?: RunResult
  /** Rule internals (random stream, flags, schedule). Do not read outside core. */
  sys: unknown
}
