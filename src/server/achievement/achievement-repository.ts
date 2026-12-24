import { and, asc, eq, sql } from 'drizzle-orm'
import { getDb } from '../db'
import { achievementUnlock } from '../db/schema'
import type { Tx } from '../db/types'
import type { Unlock, Unlocks } from './types'

/** What a player has, oldest first. */
export async function findByPlayer(userId: string): Promise<Unlock[]> {
  const db = await getDb()
  return db
    .select({
      id: achievementUnlock.achievementId,
      unlockedAt: achievementUnlock.unlockedAt,
    })
    .from(achievementUnlock)
    .where(eq(achievementUnlock.userId, userId))
    .orderBy(
      asc(achievementUnlock.unlockedAt),
      asc(achievementUnlock.achievementId),
    )
}

/** The achievements a player first earned in this run. */
export async function findIdsByRun(
  userId: string,
  runId: string,
): Promise<string[]> {
  const db = await getDb()
  const rows = await db
    .select({ id: achievementUnlock.achievementId })
    .from(achievementUnlock)
    .where(
      and(
        eq(achievementUnlock.runId, runId),
        eq(achievementUnlock.userId, userId),
      ),
    )
  return rows.map(row => row.id)
}

/** Skips the ones the player already has. */
export async function unlock(
  tx: Tx,
  { userId, runId, achievementIds, unlockedAt }: Unlocks,
) {
  if (achievementIds.length === 0) return
  await tx
    .insert(achievementUnlock)
    .values(
      achievementIds.map(achievementId => ({
        userId,
        achievementId,
        runId,
        unlockedAt,
      })),
    )
    .onConflictDoNothing()
}

/** Copies a guest's achievements. Deleting the guest removes the originals. */
export async function copyToPlayer(tx: Tx, guestId: string, userId: string) {
  const unlocks = await tx
    .select()
    .from(achievementUnlock)
    .where(eq(achievementUnlock.userId, guestId))
  if (unlocks.length === 0) return
  // When both have an achievement, keep whichever was earned first.
  await tx
    .insert(achievementUnlock)
    .values(unlocks.map(row => ({ ...row, userId })))
    .onConflictDoUpdate({
      target: [achievementUnlock.userId, achievementUnlock.achievementId],
      set: {
        runId: sql`excluded.run_id`,
        unlockedAt: sql`excluded.unlocked_at`,
      },
      setWhere: sql`excluded.unlocked_at < ${achievementUnlock.unlockedAt}`,
    })
}
