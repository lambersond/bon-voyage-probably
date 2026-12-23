import { utcDate } from '@/utils/utc-date'
import type { VoyageInfo } from './types'

/**
 * Whether the score can still reach the leaderboard. The daily ship is the same
 * for everyone, so the server can also hear of it when the voyage is over.
 */
export const canBeRanked = ({ runId, mode, date, outdated }: VoyageInfo) =>
  runId !== undefined ||
  (mode === 'daily' && date === utcDate() && outdated !== true)
