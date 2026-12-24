import { and, asc, desc, eq, isNotNull, sql } from 'drizzle-orm'
import { getDb } from '../db'
import { run, user } from '../db/schema'
import type { Db } from '../db/types'
import type { LeaderboardEntry } from './types'

/** Each full account's best run, ranked. Earlier runs win ties. */
function rankedRuns(db: Db, date: string | undefined) {
  const best = db
    .selectDistinctOn([run.userId], {
      runId: run.id,
      userId: run.userId,
      username:
        sql<string>`coalesce(${user.displayUsername}, ${user.username})`.as(
          'public_name',
        ),
      score: run.score,
      outcome: run.outcome,
      goalsDone: run.goalsDone,
      finishedAt: run.finishedAt,
    })
    .from(run)
    .innerJoin(user, eq(user.id, run.userId))
    .where(
      and(
        eq(run.status, 'finished'),
        date === undefined ? undefined : eq(run.dailyDate, date),
        sql`${user.isAnonymous} is not true`,
        isNotNull(user.username),
      ),
    )
    .orderBy(run.userId, desc(run.score), asc(run.finishedAt), asc(run.id))
    .as('best')

  return db
    .select({
      rank: sql<number>`(row_number() over (order by ${best.score} desc, ${best.finishedAt}, ${best.runId}))::int`.as(
        'rank',
      ),
      userId: best.userId,
      username: best.username,
      score: best.score,
      outcome: best.outcome,
      goalsDone: best.goalsDone,
      finishedAt: best.finishedAt,
    })
    .from(best)
    .as('ranked')
}

/** The best runs of one day, or of all time when there is no date. */
export async function findTopRuns(
  date: string | undefined,
  limit: number,
): Promise<LeaderboardEntry[]> {
  const db = await getDb()
  const ranked = rankedRuns(db, date)
  const rows = await db
    .select({
      rank: ranked.rank,
      username: ranked.username,
      score: ranked.score,
      outcome: ranked.outcome,
      goalsDone: ranked.goalsDone,
      finishedAt: ranked.finishedAt,
    })
    .from(ranked)
    .orderBy(asc(ranked.rank))
    .limit(limit)
  // A database constraint makes these columns non-null on finished runs.
  return rows as LeaderboardEntry[]
}

export async function findRank(
  userId: string,
  date: string | undefined,
): Promise<number | undefined> {
  const db = await getDb()
  const ranked = rankedRuns(db, date)
  const [row] = await db
    .select({ rank: ranked.rank })
    .from(ranked)
    .where(eq(ranked.userId, userId))
  return row?.rank
}
