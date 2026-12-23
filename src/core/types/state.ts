import type { RunResult } from './result'
import type { Dir, Ship } from './ship'

/** 0-100 each, except money (whole dollars, may go negative). */
export interface Stats {
  health: number
  hydration: number
  suspicion: number
  money: number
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

/** Things done to a player over time. Rules live in core/minute. */
export type ConditionId =
  | 'norovirus'
  | 'foodPoisoning'
  | 'urgent'
  | 'dark'
  /** Carrying a glow stick, for as long as it is dark. */
  | 'glow'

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
  target?: { x: number; y: number }
}

/** What the renderer and UI may read. Internal fields go in `sys`. */
export interface GameState {
  rulesVersion: number
  seed: string
  ship: Ship
  phase: 'explore' | 'dialogue' | 'ended'
  /** Minutes since midnight. The day runs 8:00 (480) to 24:00 (1440). */
  clock: number
  player: { x: number; y: number; facing: Dir }
  stats: Stats
  /** Ship-wide share of passengers ill, 0-100. "Code Red" from 3. */
  outbreak: number
  conditions: ConditionId[]
  goals: GoalView[]
  dialogue?: DialogueView
  urgent?: UrgentView
  result?: RunResult
  /** Rule internals (random stream, flags, schedule). Do not read outside core. */
  sys: unknown
}
