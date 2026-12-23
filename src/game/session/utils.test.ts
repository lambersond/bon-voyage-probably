import { canBeRanked } from './utils'
import { utcDate } from '@/utils/utc-date'

const info = { seed: 'deck', mode: 'free', date: utcDate() } as const

describe('game/session/utils', () => {
  it('should rank only voyages that the server knows', () => {
    expect(canBeRanked({ ...info, runId: 'run-1' })).toBe(true)
    expect(canBeRanked(info)).toBe(false)
  })

  it("should let the server hear of today's daily voyage later", () => {
    const daily = { ...info, mode: 'daily' } as const
    expect(canBeRanked(daily)).toBe(true)
    expect(canBeRanked({ ...daily, date: '2001-01-01' })).toBe(false)
    expect(canBeRanked({ ...daily, outdated: true })).toBe(false)
  })
})
