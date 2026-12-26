/** @jest-environment node */
import { EXPERT, playDay } from '@/test-utils/bot'
import { playMany } from '@/test-utils/tally'

const play = (helps: boolean) =>
  playMany(100, (p, i) => playDay(p, { ...EXPERT, helps }, i + 1))

describe('balance: doing favors', () => {
  const alone = play(false)
  const helping = play(true)

  it('is worth the time', () => {
    expect(helping.medianScore).toBeGreaterThan(alone.medianScore)
  })

  it('costs nobody their life', () => {
    expect(helping.survived).toBeGreaterThanOrEqual(alone.survived)
  })

  it('shows only proper text and sums', () => {
    expect(helping.problems).toEqual([])
  })
})
