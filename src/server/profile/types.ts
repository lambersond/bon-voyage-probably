import type { Unlock } from '../achievement/types'
import type { DeathCause, Outcome } from '@/core/types'
import type { RunMode } from '@/types/api'

export interface ProfileRun {
  id: string
  mode: RunMode
  score: number
  outcome: Outcome
  cause?: DeathCause
  goalsDone: number
  epitaph: string
  finishedAt: Date
}

export interface Profile {
  username?: string
  isGuest: boolean
  /** Finished runs. */
  runs: number
  bestScore?: number
  survived: number
  /** The latest ten, newest first. */
  recentRuns: ProfileRun[]
  unlocked: Unlock[]
}
