/** @jest-environment node */
import { EXPERT, playDay } from '@/test-utils/bot'
import { playMany, SENSIBLE_MEDIAN } from '@/test-utils/tally'

describe('balance: an expert', () => {
  const tally = playMany(200, (p, i) => playDay(p, EXPERT, i + 1))

  it('nearly always survives', () => {
    expect(tally.survived / tally.runs).toBeGreaterThan(0.95)
  })

  it('scores more than a sensible player', () => {
    expect(tally.medianScore).toBeGreaterThan(SENSIBLE_MEDIAN.most)
  })

  it('never finishes every goal', () => {
    expect(tally.allGoals).toBe(0)
  })

  it('sees only proper text and sums', () => {
    expect(tally.problems).toEqual([])
  })
})
