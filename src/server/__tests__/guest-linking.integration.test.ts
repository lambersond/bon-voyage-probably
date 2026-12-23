/** @jest-environment node */
import { eq } from 'drizzle-orm'
import { moveGuestData } from '@/server/auth/link-guest'
import { getDb } from '@/server/db'
import { achievementUnlock } from '@/server/db/schema'
import { leaderboardService } from '@/server/leaderboard'
import { profileService } from '@/server/profile'
import { Browser } from '@/test-utils/server/browser'
import { PASSWORD } from '@/test-utils/server/constants'
import { fakeLog, replay } from '@/test-utils/server/fake-rules'
import { ok, statusOf } from '@/test-utils/server/responses'
import { runsOf, unlocksOf, userRow } from '@/test-utils/server/rows'
import { useTestDatabase } from '@/test-utils/server/test-database'
import type { FinishRunResponse } from '@/types/api'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)
jest.mock('@/server/auth/link-guest', () => {
  const actual = jest.requireActual('@/server/auth/link-guest')
  return { moveGuestData: jest.fn(actual.moveGuestData) }
})

useTestDatabase()

describe('moving a guest to an account', () => {
  it('keeps runs and achievements on sign-up', async () => {
    const browser = await new Browser().guest()
    const guestId = await browser.userId()
    const guestCookies = new Map(browser.cookies)
    await browser.play(80, ['first', 'second'])
    await browser.play(60, [], 'daily')
    const open = await browser.start()

    await ok(browser.signUp('Castaway'))
    const userId = await browser.userId()
    expect(userId).not.toBe(guestId)
    expect(await userRow(guestId)).toBeUndefined()
    expect(await runsOf(userId)).toHaveLength(3)
    expect(await unlocksOf(userId)).toHaveLength(2)

    // A run started as a guest can be finished from the new account.
    const done = await ok<FinishRunResponse>(
      browser.finish(open.runId, fakeLog(5, ['second', 'third'])),
    )
    expect(done.unlocked).toEqual(['third'])
    expect(done.rank).toBe(1)
    const [top] = await leaderboardService.getLeaderboard({ board: 'all' })
    expect(top).toMatchObject({ username: 'Castaway', score: 80 })

    browser.cookies = guestCookies
    expect(await browser.session()).toBeUndefined()
  })

  it.each(['username', 'email'])(
    'merges into an existing account on sign-in by %s',
    async how => {
      const name = how === 'email' ? 'Mailbox' : 'Lighthouse'
      const home = new Browser()
      await ok(home.signUp(name))
      const userId = await home.userId()

      const away = await new Browser().guest()
      const guestId = await away.userId()
      // "first" is earned by the guest earlier, "second" by the account.
      const early = await away.start()
      await ok(away.finish(early.runId, fakeLog(10, ['first'])))
      await home.play(20, ['first', 'second'])
      await away.play(30, ['second', 'third'])
      const guestUnlocks = await unlocksOf(guestId)
      const homeUnlocks = await unlocksOf(userId)

      await ok(
        how === 'username'
          ? away.signIn(name)
          : away.post('/api/auth/sign-in/email', {
              email: `${name.toLowerCase()}@example.com`,
              password: PASSWORD,
            }),
      )
      expect(await away.userId()).toBe(userId)
      expect(await userRow(guestId)).toBeUndefined()
      const runs = await runsOf(userId)
      expect(runs.map(row => row.score)).toEqual([10, 20, 30])

      const merged = await unlocksOf(userId)
      expect(merged.map(row => row.achievementId)).toEqual([
        'first',
        'second',
        'third',
      ])
      expect(merged[0]).toEqual({ ...guestUnlocks[0], userId })
      expect(merged[0]!.runId).toBe(early.runId)
      expect(merged[1]).toEqual(homeUnlocks[1])
      expect(await profileService.getProfile(userId)).toMatchObject({
        runs: 3,
        bestScore: 30,
      })
    },
  )

  it('leaves the guest alone when signing in fails', async () => {
    const owner = new Browser()
    await ok(owner.signUp('Locked_Out'))
    const guest = await new Browser().guest()
    const guestId = await guest.userId()
    await guest.play(10, ['first'])
    expect(await statusOf(guest.signIn('Locked_Out', 'wrong password'))).toBe(
      401,
    )
    expect(await statusOf(guest.signUp('locked_out'))).toBe(400)
    expect(await guest.userId()).toBe(guestId)
    expect(await runsOf(guestId)).toHaveLength(1)
  })

  it('loses nothing when the move fails, and works on the next try', async () => {
    const guest = await new Browser().guest()
    const guestId = await guest.userId()
    await guest.play(10, ['first'])
    jest.mocked(moveGuestData).mockRejectedValueOnce(new Error('database down'))
    jest.spyOn(console, 'error').mockImplementationOnce(() => {})
    expect(await statusOf(guest.signUp('Unlucky'))).toBe(500)
    expect(await guest.userId()).toBe(guestId)
    expect(await runsOf(guestId)).toHaveLength(1)
    expect(await unlocksOf(guestId)).toHaveLength(1)

    await ok(guest.signIn('Unlucky'))
    const userId = await guest.userId()
    expect(await userRow(guestId)).toBeUndefined()
    expect(await runsOf(userId)).toHaveLength(1)
    expect(await unlocksOf(userId)).toHaveLength(1)
  })

  it('does not merge one full account into another', async () => {
    const [one, two] = [new Browser(), new Browser()]
    await ok(one.signUp('PortSide'))
    await ok(two.signUp('Starboard'))
    const portId = await one.userId()
    await one.play(10)
    await ok(one.signIn('Starboard'))
    expect(await userRow(portId)).toBeDefined()
    expect(await runsOf(portId)).toHaveLength(1)
    await moveGuestData(await getDb(), portId, await one.userId())
    expect(await runsOf(portId)).toHaveLength(1)
  })

  it('saves a run that moves while its log is being checked', async () => {
    const home = new Browser()
    await ok(home.signUp('Stowaway'))
    const userId = await home.userId()
    const guest = await new Browser().guest()
    const guestId = await guest.userId()
    const { runId } = await guest.start()
    const db = await getDb()

    let moved: Promise<void> | undefined
    replay.mockImplementationOnce((seed, log) => {
      moved = moveGuestData(db, guestId, userId)
      return replay(seed, log)
    })
    await ok(guest.finish(runId, fakeLog(10, ['first'])))
    await moved
    expect(await runsOf(userId)).toMatchObject([
      { id: runId, status: 'finished', score: 10 },
    ])
    expect(await unlocksOf(userId)).toHaveLength(1)
  })

  it('never loses a run that finishes or starts during the move', async () => {
    const db = await getDb()
    const home = new Browser()
    await ok(home.signUp('Racer'))
    const userId = await home.userId()
    const seen = { finish: new Set<number>(), start: new Set<number>() }

    for (let round = 0; round < 40; round++) {
      const guest = await new Browser().guest()
      const guestId = await guest.userId()
      const { runId } = await guest.start()
      const achievement = ['first', 'second', 'third'][round % 3]!
      await db
        .delete(achievementUnlock)
        .where(eq(achievementUnlock.userId, userId))

      // Shift the move across the other two requests, 1 ms at a time.
      const [finished, started] = await Promise.all([
        guest.finish(runId, fakeLog(10, [achievement])),
        guest.post('/api/runs', { mode: 'free' }),
        new Promise(resolve => setTimeout(resolve, round % 20)).then(() =>
          moveGuestData(db, guestId, userId),
        ),
      ])
      seen.finish.add(finished.status)
      seen.start.add(started.status)

      expect(await userRow(guestId)).toBeUndefined()
      const rows = await runsOf(userId)
      const saved = finished.status === 200
      if (!saved) expect([401, 404]).toContain(finished.status)
      expect(rows.find(row => row.id === runId)?.status).toBe(
        saved ? 'finished' : 'open',
      )
      expect(await unlocksOf(userId)).toHaveLength(saved ? 1 : 0)

      if (started.status === 200) {
        const { runId: id } = (await started.json()) as { runId: string }
        expect(rows.map(row => row.id)).toContain(id)
      } else expect(started.status).toBe(401)
    }
    // Otherwise the loop above never tested the interesting case.
    expect(seen.finish).toContain(200)
    expect(seen.start).toContain(200)
  })
})
