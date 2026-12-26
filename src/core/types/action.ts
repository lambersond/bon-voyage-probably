import type { ItemId } from './item'
import type { RunResult } from './result'
import type { Dir } from './ship'
import type { ConditionId, GameState, IncidentId, Stats } from './state'

/** `move` steps if the tile is free, otherwise only turns. `face` only turns. */
export type Action =
  | { t: 'move'; dir: Dir }
  | { t: 'face'; dir: Dir }
  | { t: 'interact' }
  | { t: 'advance' }
  | { t: 'choose'; i: number }
  | { t: 'wait' }
  /** From now on, this many steps take a minute. */
  | { t: 'pace'; steps: number }

export type GameEvent =
  | { t: 'moved' }
  | { t: 'bumped' }
  | { t: 'spoke'; npcId: string }
  | { t: 'bitten' }
  | { t: 'incident'; id: IncidentId }
  | { t: 'stat'; stat: keyof Stats; delta: number }
  | { t: 'condition'; id: ConditionId; on: boolean }
  /** Into the bag, or out of it. */
  | { t: 'item'; id: ItemId; got: boolean }
  | { t: 'goal'; id: string; done: boolean }
  | { t: 'shake' }
  | { t: 'shipChanged' }
  /** An urgent one is about this very moment, and cannot wait. */
  | { t: 'toast'; text: string; isUrgent?: boolean }
  | { t: 'achievement'; id: string }
  | { t: 'ended' }

/**
 * An action that changes nothing gives the same state object back. Such actions
 * need not be logged: leaving them out replays to the same result.
 */
export interface StepResult {
  state: GameState
  events: GameEvent[]
}

export interface ReplayResult {
  ok: boolean
  error?: string
  state?: GameState
  result?: RunResult
  achievements: string[]
}
