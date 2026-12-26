/** @jest-environment node */
import { favorViews } from '@/core'
import { EXPERT, playDay } from '@/test-utils/bot'
import { playMany } from '@/test-utils/tally'

/** Nothing on their mind but what others would like. */
const HELPFUL = { ...EXPERT, goals: false, helps: true }

describe('favors', () => {
  const left: string[] = []
  const tally = playMany(200, (p, i) => {
    playDay(p, HELPFUL, i + 1)
    const done = favorViews(p.state).filter(f => f.status === 'done')
    if (done.length !== 3) left.push(p.state.seed)
  })

  it('can all be done by following the list and the arrow', () => {
    expect(left).toEqual([])
  })

  it('cost nobody their life', () => {
    expect(tally.survived).toBe(tally.runs)
  })

  it('come with proper text and sums only', () => {
    expect(tally.problems).toEqual([])
  })
})
