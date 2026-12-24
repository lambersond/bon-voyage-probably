/** @jest-environment node */
import { HERMIT, playDay, playRandom } from '@/test-utils/bot'
import { playMany, SENSIBLE_MEDIAN } from '@/test-utils/tally'

describe('balance: hiding in the cabin', () => {
  const tally = playMany(200, (p, i) => playDay(p, HERMIT, i + 1))

  it('is safe, but scores far less than taking part', () => {
    expect(tally.survived / tally.runs).toBeGreaterThan(0.95)
    expect(tally.medianScore).toBeLessThan(SENSIBLE_MEDIAN.least * 0.6)
  })

  it('shows only proper text and sums', () => {
    expect(tally.problems).toEqual([])
  })
})

describe('balance: pressing buttons at random', () => {
  const tally = playMany(300, (p, i) => playRandom(p, i * 104_729 + 7))

  it('is nearly always fatal', () => {
    expect(tally.survived / tally.runs).toBeLessThan(0.1)
  })

  it('shows only proper text and sums', () => {
    expect(tally.problems).toEqual([])
  })
})
