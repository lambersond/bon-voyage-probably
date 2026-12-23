import * as achievementRepository from '../achievement/achievement-repository'
import { publicName } from '../auth/utils'
import * as repository from './profile-repository'
import type { Profile } from './types'

/** Only the badges, for a page that shows nothing else. */
export const getUnlocked = (userId: string) =>
  achievementRepository.findByPlayer(userId)

/** For the player's own page. Do not call it with an id from the browser. */
export async function getProfile(userId: string): Promise<Profile | undefined> {
  const [player, totals, recent, unlocked] = await Promise.all([
    repository.findPlayer(userId),
    repository.findTotals(userId),
    repository.findRecentRuns(userId),
    achievementRepository.findByPlayer(userId),
  ])
  if (!player) return undefined
  return {
    username: publicName(player),
    isGuest: player.isAnonymous === true,
    runs: totals?.runs ?? 0,
    bestScore: totals?.bestScore ?? undefined,
    survived: totals?.survived ?? 0,
    recentRuns: recent.flatMap(({ id, mode, result, finishedAt }) =>
      result && finishedAt
        ? {
            id,
            mode,
            score: result.score,
            outcome: result.outcome,
            cause: result.cause,
            goalsDone: result.goalsDone,
            epitaph: result.epitaph,
            finishedAt,
          }
        : [],
    ),
    unlocked,
  }
}
