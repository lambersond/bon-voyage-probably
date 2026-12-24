import type { RunResult } from '@/core/types'

export type RunMode = 'daily' | 'free'

/** POST /api/runs */
export interface StartRunRequest {
  mode: RunMode
}

export interface StartRunResponse {
  runId: string
  seed: string
  mode: RunMode
  rulesVersion: number
}

/** POST /api/runs/[id]/finish */
export interface FinishRunRequest {
  log: string
  rulesVersion: number
}

export interface FinishRunResponse {
  result: RunResult
  /** Achievements this run earned for the first time. */
  unlocked: string[]
  /**
   * The player's place on the board, by their best run: that day's board for a
   * daily run, the all-time board for a free one. Absent for guests.
   */
  rank?: number
  /** UTC date of the board of a daily run. */
  dailyDate?: string
}

export type ApiErrorCode =
  | 'bad_request'
  | 'bad_log'
  | 'bad_origin'
  | 'not_signed_in'
  | 'not_found'
  | 'rules_changed'
  | 'run_expired'
  | 'too_large'
  | 'too_many_guests'
  | 'too_many_runs'
  | 'too_many_attempts'
  | 'server_error'

/** Body of every response that is not 200. */
export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string }
}
