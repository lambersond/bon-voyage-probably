/** @jest-environment node */
import { eq } from 'drizzle-orm'
import { RUN_LIFETIME_MS } from '@/constants/run'
import { getDb } from '@/server/db'
import { run } from '@/server/db/schema'
import { MAX_ATTEMPTS } from '@/server/run/constants'
import { Browser } from '@/test-utils/server/browser'
import { fakeLog, replay } from '@/test-utils/server/fake-rules'
import { errorCode, ok, statusOf } from '@/test-utils/server/responses'
import { runRow, unlocksOf } from '@/test-utils/server/rows'
import { useTestDatabase } from '@/test-utils/server/test-database'
import type { FinishRunResponse } from '@/types/api'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)

useTestDatabase()

describe('finishing a run', () => {
  it('stores what the server worked out, not what the browser says', async () => {
    const guest = await new Browser().guest()
    const { runId, seed } = await guest.start()
    const response = await guest.post(`/api/runs/${runId}/finish`, {
      log: fakeLog(120, ['second', 'first', 'made-up']),
      rulesVersion: 7,
      score: 999_999,
      result: { score: 999_999 },
    })
    expect(await ok(response)).toEqual({
      result: expect.objectContaining({ score: 120, outcome: 'survived' }),
      unlocked: ['first', 'second'],
      rank: undefined,
      dailyDate: undefined,
    })
    expect(replay).toHaveBeenLastCalledWith(
      seed,
      fakeLog(120, ['second', 'first', 'made-up']),
    )
    expect(await runRow(runId)).toMatchObject({
      status: 'finished',
      score: 120,
      goalsDone: 2,
      attempts: 1,
    })
  })

  it('returns the stored result when repeated', async () => {
    const guest = await new Browser().guest()
    const { runId } = await guest.start()
    const first = await ok(guest.finish(runId, fakeLog(50, ['first'])))
    replay.mockClear()
    const again = await guest.finish(runId, fakeLog(900, ['second']))
    expect(await ok(again)).toEqual(first)
    expect(await ok(guest.finish(runId, 'junk', 1))).toEqual(first)
    expect(replay).not.toHaveBeenCalled()
  })

  it('only reports achievements that are new', async () => {
    const guest = await new Browser().guest()
    const first = await guest.play(1, ['first'])
    expect(first.unlocked).toEqual(['first'])
    const second = await guest.play(1, ['first', 'third'])
    expect(second.unlocked).toEqual(['third'])
  })

  it('accepts one of several simultaneous requests', async () => {
    const guest = await new Browser().guest()
    const userId = await guest.userId()
    const { runId } = await guest.start()
    const responses = await Promise.all(
      [10, 20, 30, 40].map(score =>
        guest.finish(runId, fakeLog(score, ['first'])),
      ),
    )
    const bodies = await Promise.all(
      responses.map(response => ok<FinishRunResponse>(response)),
    )
    for (const body of bodies) expect(body).toEqual(bodies[0])
    expect(await unlocksOf(userId)).toHaveLength(1)
    expect(await runRow(runId)).toMatchObject({
      score: bodies[0]!.result.score,
    })
  })

  it('gives one unlock to two runs that finish together', async () => {
    const guest = await new Browser().guest()
    const runs = [await guest.start(), await guest.start()]
    const bodies = await Promise.all(
      runs.map(async ({ runId }) =>
        ok<FinishRunResponse>(guest.finish(runId, fakeLog(5, ['first']))),
      ),
    )
    expect(bodies.flatMap(body => body.unlocked)).toEqual(['first'])
  })

  it('hides runs from everyone but their owner', async () => {
    const owner = await new Browser().guest()
    const other = await new Browser().guest()
    const { runId } = await owner.start()
    const log = fakeLog(5)
    const signedOut = await new Browser().finish(runId, log)
    expect(signedOut.status).toBe(401)
    expect(await statusOf(other.finish(runId, log))).toBe(404)
    await ok(owner.finish(runId, log))
    expect(await statusOf(other.finish(runId, log))).toBe(404)
    expect(await statusOf(owner.finish('not-an-id', log))).toBe(404)
    expect(await statusOf(owner.finish(crypto.randomUUID(), log))).toBe(404)
  })

  it('refuses a different rules version', async () => {
    const guest = await new Browser().guest()
    const { runId } = await guest.start()
    const response = await guest.finish(runId, fakeLog(5), 6)
    expect(response.status).toBe(409)
    expect(await errorCode(response)).toBe('rules_changed')
    await ok(guest.finish(runId, fakeLog(5)))
  })

  it('refuses runs that started under older rules', async () => {
    const guest = await new Browser().guest()
    const { runId } = await guest.start()
    const db = await getDb()
    await db.update(run).set({ rulesVersion: 6 }).where(eq(run.id, runId))
    expect(await statusOf(guest.finish(runId, fakeLog(5), 6))).toBe(409)
    expect(await statusOf(guest.finish(runId, fakeLog(5), 7))).toBe(409)
  })

  it('refuses bad and unfinished logs, a limited number of times', async () => {
    const guest = await new Browser().guest()
    const { runId } = await guest.start()
    replay.mockClear()
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const response = await guest.finish(runId, i % 2 ? 'junk' : 'unfinished')
      expect(response.status).toBe(400)
      expect(await errorCode(response)).toBe('bad_log')
    }
    const last = await guest.finish(runId, fakeLog(5))
    expect(last.status).toBe(429)
    expect(await errorCode(last)).toBe('too_many_attempts')
    expect(replay).toHaveBeenCalledTimes(MAX_ATTEMPTS)
  })

  it('refuses a run that is too old', async () => {
    const guest = await new Browser().guest()
    const { runId } = await guest.start()
    const db = await getDb()
    await db
      .update(run)
      .set({ startedAt: new Date(Date.now() - RUN_LIFETIME_MS - 1000) })
      .where(eq(run.id, runId))
    expect(await statusOf(guest.finish(runId, fakeLog(5)))).toBe(410)
    expect(await runRow(runId)).toMatchObject({ status: 'expired' })
  })

  it('refuses large bodies before reading them', async () => {
    const guest = await new Browser().guest()
    const { runId } = await guest.start()
    replay.mockClear()
    const large = await guest.finish(runId, 'x'.repeat(5000))
    expect(large.status).toBe(413)
    // A few bytes over the log limit, but within the room for JSON.
    expect(await statusOf(guest.finish(runId, 'x'.repeat(2001)))).toBe(400)
    // Multi-byte text counts in bytes.
    expect(await statusOf(guest.finish(runId, '\u20AC'.repeat(700)))).toBe(400)
    expect(replay).not.toHaveBeenCalled()
    expect(await runRow(runId)).toMatchObject({ attempts: 0 })
  })
})
