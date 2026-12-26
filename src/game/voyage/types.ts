import type { GameSession, SavedVoyage } from '../session'
import type { RunResult } from '@/core/types'
import type { FinishRunResponse, RunMode } from '@/types/api'

/** A finished voyage that the server has not confirmed yet. */
export interface UnsentVoyage extends SavedVoyage {
  id: string
  ship: string
  result: RunResult
}

export interface Settings {
  brisk: boolean
  /** Steps that take one minute. */
  pace: number
  /** The same during tests, once it was changed in one. */
  testPace?: number
  /** The player has walked and used something, so no more hints. */
  taught: boolean
  /** Ids of the tips that the player has read. */
  tips: string[]
}

/** What became of a finished voyage. */
export type Delivery =
  | { kind: 'sending' }
  | { kind: 'sent'; response: FinishRunResponse }
  /** Not saved on the server. `retry` tells whether trying again can help. */
  | { kind: 'unsent'; retry: boolean; message: string }

export type Voyage =
  | { status: 'idle' }
  | { status: 'boarding'; mode: RunMode }
  | { status: 'playing'; session: GameSession; notice: string | undefined }
  | {
      status: 'ended'
      session: GameSession
      result: RunResult
      delivery: Delivery
      /** Set while the voyage is still waiting to be sent. */
      unsentId?: string
    }
