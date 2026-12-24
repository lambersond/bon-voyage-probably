/** @jest-environment node */
import { profileService } from '@/server/profile'
import { Browser } from '@/test-utils/server/browser'
import { ok } from '@/test-utils/server/responses'
import { useTestDatabase } from '@/test-utils/server/test-database'

jest.mock('@/server/rules', () =>
  jest.requireActual('@/test-utils/server/fake-rules'),
)

useTestDatabase()

describe('a profile', () => {
  it('sums up a player', async () => {
    const player = new Browser()
    await ok(player.signUp('SaltyDog'))
    const userId = await player.userId()
    await player.play(40, ['first'])
    await player.play(90, ['second'], 'daily', 'died')
    await player.start()
    const profile = await profileService.getProfile(userId)
    expect(profile).toMatchObject({
      username: 'SaltyDog',
      isGuest: false,
      runs: 2,
      bestScore: 90,
      survived: 1,
      unlocked: [{ id: 'first' }, { id: 'second' }],
    })
    expect(profile!.recentRuns.map(recent => recent.score)).toEqual([90, 40])
    expect(profile!.recentRuns[0]).toMatchObject({
      mode: 'daily',
      outcome: 'died',
      cause: 'dehydration',
      epitaph: 'Went to the buffet.',
    })
    expect(JSON.stringify(profile)).not.toContain(userId)
    expect(JSON.stringify(profile)).not.toContain('@')
  })

  it('describes a guest who has not played', async () => {
    const guest = await new Browser().guest()
    expect(await profileService.getProfile(await guest.userId())).toEqual({
      username: undefined,
      isGuest: true,
      runs: 0,
      bestScore: undefined,
      survived: 0,
      recentRuns: [],
      unlocked: [],
    })
    expect(await profileService.getProfile('nobody')).toBeUndefined()
  })
})
