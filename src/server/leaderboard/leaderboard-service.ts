import * as repository from './leaderboard-repository'
import { isUtcDate, utcDate } from '@/utils/utc-date'
import type { LeaderboardEntry, LeaderboardOptions } from './types'

const MAX_LIMIT = 100

export async function getLeaderboard({
  board,
  date,
  limit = 20,
}: LeaderboardOptions): Promise<LeaderboardEntry[]> {
  const day = board === 'daily' ? (date ?? utcDate()) : undefined
  if (day !== undefined && !isUtcDate(day)) return []
  const rows = Math.min(Math.max(1, Math.trunc(limit) || 1), MAX_LIMIT)
  return repository.findTopRuns(day, rows)
}

/**
 * A player's place by their best run, on that day's board or, without a date,
 * on the all-time one. Absent for guests and new players.
 */
export const getRank = (userId: string, dailyDate?: string) =>
  repository.findRank(userId, dailyDate)
