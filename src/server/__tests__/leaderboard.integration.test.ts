/** @jest-environment node */
import { leaderboardService } from '@/server/leaderboard'
import { Browser } from '@/test-utils/server/browser'
import { ok } from '@/test-utils/server/responses'
import { useTestDatabase } from '@/test-utils/server/test-database'
import type { FinishRunResponse } from '@/types/api'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)

useTestDatabase()

async function rankAfter(played: Promise<FinishRunResponse>) {
  const { rank } = await played
  return rank
}

describe('the leaderboard', () => {
  it('ranks each account by its best run and leaves guests out', async () => {
    const [ann, bob, guest] = [new Browser(), new Browser(), new Browser()]
    await ok(ann.signUp('Ann_Chovy'))
    await ok(bob.signUp('BobbingBob'))
    await guest.guest()

    expect(await rankAfter(guest.play(9000, [], 'daily'))).toBeUndefined()
    expect(await rankAfter(ann.play(100, [], 'daily'))).toBe(1)
    expect(await rankAfter(bob.play(300, [], 'daily', 'died'))).toBe(1)
    // The rank is for the best run, even when this one is worse.
    expect(await rankAfter(bob.play(50, [], 'daily'))).toBe(1)
    expect(await rankAfter(ann.play(200, [], 'daily'))).toBe(2)
    expect(await rankAfter(ann.play(500, [], 'free'))).toBe(1)

    expect(await leaderboardService.getLeaderboard({ board: 'daily' })).toEqual(
      [
        {
          rank: 1,
          username: 'BobbingBob',
          score: 300,
          outcome: 'died',
          goalsDone: 2,
          finishedAt: expect.any(Date),
        },
        {
          rank: 2,
          username: 'Ann_Chovy',
          score: 200,
          outcome: 'survived',
          goalsDone: 2,
          finishedAt: expect.any(Date),
        },
      ],
    )
    const all = await leaderboardService.getLeaderboard({ board: 'all' })
    expect(all.map(entry => [entry.username, entry.score])).toEqual([
      ['Ann_Chovy', 500],
      ['BobbingBob', 300],
    ])
    expect(
      await leaderboardService.getLeaderboard({ board: 'all', limit: 1 }),
    ).toHaveLength(1)
    expect(
      await leaderboardService.getLeaderboard({
        board: 'daily',
        date: '2020-01-01',
      }),
    ).toEqual([])
  })

  it('puts the earlier run first in a tie', async () => {
    const [early, late] = [new Browser(), new Browser()]
    await ok(early.signUp('EarlyBird'))
    await ok(late.signUp('LateLunch'))
    expect(await rankAfter(early.play(7777))).toBe(1)
    expect(await rankAfter(late.play(7777))).toBe(2)
  })

  it.each(['yesterday', '2026-02-30', "'; drop table run", ''])(
    'returns nothing for the date %j',
    async date => {
      expect(
        await leaderboardService.getLeaderboard({ board: 'daily', date }),
      ).toEqual([])
    },
  )
})
