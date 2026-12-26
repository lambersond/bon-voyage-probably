import type { GameEvent, GameState } from '@/core'
import type { RunMode } from '@/types/api'

/** The server never hears of a test. */
export type VoyageMode = RunMode | 'test'

export interface VoyageInfo {
  /** Absent when the server does not know about this voyage. */
  runId?: string
  seed: string
  mode: VoyageMode
  /** UTC date the voyage began. */
  date: string
  /** When it began. Absent in saves from before this was kept. */
  startedAt?: number
  /** The server had newer rules when it began, so it will refuse the score. */
  outdated?: boolean
}

/** Everything needed to rebuild a voyage by replaying it. */
export interface SavedVoyage extends VoyageInfo {
  rulesVersion: number
  log: string
}

export type VoyageEventListener = (event: GameEvent, state: GameState) => void
