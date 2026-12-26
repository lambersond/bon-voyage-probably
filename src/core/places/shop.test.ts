/** @jest-environment node */
import { awake, visit } from '@/test-utils/player'
import type { GameState } from '../types'

/** Someone at the counter of the gift shop, on a day without incidents. */
function atTheCounter(change: Partial<GameState> = {}) {
  const p = awake('customer')
  const sys = { ...(p.state.sys as object), sched: [] }
  p.state = { ...p.state, sys, ...change }
  while (!p.approach(p.props('giftCounter')));
  const buy = (label: string) => {
    p.answer(labels => labels.indexOf(label))
  }
  return { p, buy }
}

const labelsOf = ({ dialogue }: GameState) =>
  dialogue?.choices.map(q => q.label)

describe('the gift shop', () => {
  it('sells one of each', () => {
    const { p, buy } = atTheCounter()
    const { clock } = p.state
    buy('Buy the enamel mug')
    expect(p.state.stats.money).toBe(200 - 24)
    expect(p.state.clock).toBe(clock + 2)
    expect(p.state.bag).toEqual(['mug'])
    expect(labelsOf(p.state)).toContain('Buy the postcard')
    expect(labelsOf(p.state)).not.toContain('Buy the enamel mug')
    expect(labelsOf(p.state)).toContain('That is all')
  })

  // The browser takes two pages with the same words for one. Whoever presses
  // twice then buys the next thing, too, without having read about it.
  it('says what it has sold', () => {
    const { p, buy } = atTheCounter()
    buy('Buy the postcard')
    expect(p.state.dialogue?.pages[0]).toContain('one postcard')
    buy('Buy the iceberg toffee')
    expect(p.state.dialogue?.pages[0]).toContain('one iceberg toffee')
  })

  it('has somebody at the till who sells the same', () => {
    const p = awake('customer')
    const { offered } = visit(p, p.npc('clerk'))
    expect(offered).toContain('Buy the postcard')
  })

  it('shows what costs too much, but does not sell it', () => {
    const { p } = atTheCounter()
    p.state = { ...p.state, stats: { ...p.state.stats, money: 20 } }
    p.answer((_, open) => open.at(-1)!)
    p.act({ t: 'interact' })
    const mug = p.state.dialogue?.choices.find(q => q.label.includes('mug'))
    expect(mug).toMatchObject({ disabled: true, hint: 'You need $24' })
  })

  it('cures a bite, like everything that costs something', () => {
    const { p, buy } = atTheCounter({ conditions: ['bitten'] })
    buy('Buy the postcard')
    expect(p.state.conditions).toEqual([])
  })
})
