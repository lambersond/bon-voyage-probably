import { randomUUID } from 'node:crypto'
import { lt, lte, sql } from 'drizzle-orm'
import { HOUR_MS } from '../constants'
import { getDb } from '../db'
import { rateLimit } from '../db/schema'

/**
 * Adds one to a key and returns the total in its window. It shares the table
 * with Better Auth, and both clear out rows with an old `lastRequest`. Here
 * that holds the end of the window, so no row is cleared while it still counts.
 */
export async function countRequest(
  key: string,
  now: number,
  windowMs: number,
): Promise<number> {
  const db = await getDb()
  const endsAt = now + windowMs
  const isOver = lte(rateLimit.lastRequest, now)
  const [row] = await db
    .insert(rateLimit)
    .values({ id: randomUUID(), key, count: 1, lastRequest: endsAt })
    .onConflictDoUpdate({
      target: rateLimit.key,
      set: {
        count: sql`case when ${isOver} then 1 else ${rateLimit.count} + 1 end`,
        lastRequest: sql`case when ${isOver} then ${endsAt}::bigint else ${rateLimit.lastRequest} end`,
      },
    })
    .returning({ count: rateLimit.count })
  if (!row) throw new Error('The request was not counted.')
  // The keys hold internet addresses. Better Auth clears old rows so rarely that
  // they could stay for months. An hour is longer than any window it has here.
  await db.delete(rateLimit).where(lt(rateLimit.lastRequest, now - HOUR_MS))
  return row.count
}
