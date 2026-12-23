import { MAX_OPEN_RUNS } from './constants'
import { RUN_LIFETIME_MS } from '@/constants/run'
import type { OpenRun } from './types'

export const isTooOld = (startedAt: Date, now: number) =>
  startedAt.getTime() < now - RUN_LIFETIME_MS

/**
 * The open runs to give up when one more starts: the ones that are too old, and
 * the oldest ones over the limit. Expects the newest run first.
 */
export const runsToExpire = (open: OpenRun[], now: number): string[] =>
  open
    .filter(
      ({ startedAt }, i) => i >= MAX_OPEN_RUNS - 1 || isTooOld(startedAt, now),
    )
    .map(({ id }) => id)
