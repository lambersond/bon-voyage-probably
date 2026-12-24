import { and, count, desc, eq, max, sql } from 'drizzle-orm'
import { getDb } from '../db'
import { run, user } from '../db/schema'

const RECENT_RUNS = 10

const finishedBy = (userId: string) =>
  and(eq(run.userId, userId), eq(run.status, 'finished'))

export async function findPlayer(userId: string) {
  const db = await getDb()
  const [player] = await db
    .select({
      username: user.username,
      displayUsername: user.displayUsername,
      isAnonymous: user.isAnonymous,
    })
    .from(user)
    .where(eq(user.id, userId))
  return player
}

/** Counts over a player's finished runs. */
export async function findTotals(userId: string) {
  const db = await getDb()
  const [totals] = await db
    .select({
      runs: count(),
      bestScore: max(run.score),
      survived: sql<number>`(count(*) filter (where ${run.outcome} = 'survived'))::int`,
    })
    .from(run)
    .where(finishedBy(userId))
  return totals
}

/** The latest finished runs, newest first. */
export async function findRecentRuns(userId: string) {
  const db = await getDb()
  return db
    .select({
      id: run.id,
      mode: run.mode,
      result: run.result,
      finishedAt: run.finishedAt,
    })
    .from(run)
    .where(finishedBy(userId))
    .orderBy(desc(run.finishedAt), desc(run.id))
    .limit(RECENT_RUNS)
}
