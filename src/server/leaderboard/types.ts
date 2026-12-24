import type { Outcome } from '@/core/types'

export interface LeaderboardEntry {
  rank: number
  username: string
  score: number
  outcome: Outcome
  goalsDone: number
  finishedAt: Date
}

export interface LeaderboardOptions {
  board: 'daily' | 'all'
  /** UTC date, YYYY-MM-DD. Defaults to today. Only used by the daily board. */
  date?: string
  limit?: number
}
