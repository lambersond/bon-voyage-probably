/** @jest-environment node */
import { INCIDENTS } from '@/core/incidents'
import { playDay, SENSIBLE } from '@/test-utils/bot'
import { playMany, SENSIBLE_MEDIAN } from '@/test-utils/tally'

describe('balance: a sensible player', () => {
  const tally = playMany(400, (p, i) => playDay(p, SENSIBLE, i * 7919 + 3))

  it('survives most days, but not all', () => {
    const rate = tally.survived / tally.runs
    expect(rate).toBeGreaterThan(0.8)
    expect(rate).toBeLessThan(0.95)
  })

  it('scores what the other players are compared with', () => {
    expect(tally.medianScore).toBeGreaterThanOrEqual(SENSIBLE_MEDIAN.least)
    expect(tally.medianScore).toBeLessThanOrEqual(SENSIBLE_MEDIAN.most)
  })

  it('never finishes every goal', () => {
    expect(tally.allGoals).toBe(0)
  })

  it('meets every incident often enough', () => {
    const rare = INCIDENTS.map(q => q.id).filter(
      id => (tally.incidents[id] ?? 0) <= 20,
    )
    expect(rare).toEqual([])
  })

  it('sees only proper text and sums', () => {
    expect(tally.problems).toEqual([])
  })
})
