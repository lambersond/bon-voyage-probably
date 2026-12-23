import { and, count, desc, eq, gt, inArray, lt, sql } from 'drizzle-orm'
import { getDb } from '../db'
import { run, user } from '../db/schema'
import type { Db, Tx } from '../db/types'
import type { CheckedLog, NewRun, OpenRun, Run } from './types'

/**
 * Makes other changes to this player's runs wait until the transaction ends.
 * Returns false if there is no such player. Lock the player before any run, in
 * the same order everywhere, or two requests can wait on each other forever.
 */
export async function lockPlayer(tx: Tx, userId: string): Promise<boolean> {
  const found = await tx
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, userId))
    .for('update')
  return found.length > 0
}

export async function countStartsSince(
  tx: Tx,
  userId: string,
  since: Date,
): Promise<number> {
  const [recent] = await tx
    .select({ starts: count() })
    .from(run)
    .where(and(eq(run.userId, userId), gt(run.startedAt, since)))
  return recent?.starts ?? 0
}

/** Newest first. */
export const findOpen = (tx: Tx, userId: string): Promise<OpenRun[]> =>
  tx
    .select({ id: run.id, startedAt: run.startedAt })
    .from(run)
    .where(and(eq(run.userId, userId), eq(run.status, 'open')))
    .orderBy(desc(run.startedAt), desc(run.id))

/** Leaves runs alone that were finished in the meantime. */
export async function expire(db: Db, ids: string[]) {
  if (ids.length === 0) return
  await db
    .update(run)
    .set({ status: 'expired' })
    .where(and(inArray(run.id, ids), eq(run.status, 'open')))
}

export async function create(tx: Tx, values: NewRun): Promise<string> {
  const [created] = await tx
    .insert(run)
    .values(values)
    .returning({ id: run.id })
  if (!created) throw new Error('The run was not saved.')
  return created.id
}

export async function findById(id: string): Promise<Run | undefined> {
  const db = await getDb()
  const [found] = await db
    .select({
      id: run.id,
      userId: run.userId,
      seed: run.seed,
      dailyDate: run.dailyDate,
      rulesVersion: run.rulesVersion,
      status: run.status,
      result: run.result,
      startedAt: run.startedAt,
    })
    .from(run)
    .where(eq(run.id, id))
  return found
}

/** Returns false, and counts nothing, if the run is closed or out of tries. */
export async function countAttempt(id: string, max: number): Promise<boolean> {
  const db = await getDb()
  const counted = await db
    .update(run)
    .set({ attempts: sql`${run.attempts} + 1` })
    .where(and(eq(run.id, id), eq(run.status, 'open'), lt(run.attempts, max)))
    .returning({ id: run.id })
  return counted.length > 0
}

/** Returns false if the run is no longer open or belongs to someone else. */
export async function finish(
  tx: Tx,
  id: string,
  userId: string,
  { result }: CheckedLog,
  finishedAt: Date,
): Promise<boolean> {
  const saved = await tx
    .update(run)
    .set({
      status: 'finished',
      outcome: result.outcome,
      score: result.score,
      goalsDone: result.goalsDone,
      result,
      finishedAt,
    })
    .where(and(eq(run.id, id), eq(run.userId, userId), eq(run.status, 'open')))
    .returning({ id: run.id })
  return saved.length > 0
}

export async function moveToPlayer(tx: Tx, guestId: string, userId: string) {
  await tx.update(run).set({ userId }).where(eq(run.userId, guestId))
}
