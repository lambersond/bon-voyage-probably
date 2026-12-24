/** @jest-environment node */
import { sysOf } from '../context'
import { awake } from '@/test-utils/player'
import type { ConditionId, Stats } from '../types'

const NAP = 'Take a nap'

/** Someone who stands by their bed, in this state. */
function byTheBed(stats: Partial<Stats>, conditions: ConditionId[] = []) {
  const p = awake('sleepy')
  for (let n = 0; n < 100 && !p.approach(p.props('bed', 'playerCabin')); n++);
  p.answer((_, open) => open.at(-1)!)
  const until = p.state.clock + 300
  const sys = { ...sysOf(p.state), noroUntil: until, foodUntil: until }
  p.state = {
    ...p.state,
    conditions,
    stats: { ...p.state.stats, ...stats },
    sys: { ...sys, sched: [], dashAt: 0 },
  }
  p.act({ t: 'interact' })
  const nap = p.state.dialogue!.choices.find(({ label }) => label === NAP)!
  return { p, nap }
}

describe('a nap', () => {
  it('does good', () => {
    const { p, nap } = byTheBed({ health: 50, hydration: 90 })
    expect(nap.hint).toContain('+15 health')
    const { clock } = p.state
    p.answer(labels => labels.indexOf(NAP))
    expect(p.state.clock).toBe(clock + 60)
    expect(p.state.stats.health).toBeGreaterThanOrEqual(65)
  })

  it('is not for the dry, who might not wake up', () => {
    const { nap } = byTheBed({ hydration: 49 })
    expect(nap).toMatchObject({
      hint: 'Too dry to sleep. Drink first',
      disabled: true,
    })
  })

  it.each<ConditionId[][]>([
    [['norovirus']],
    [['foodPoisoning']],
    [['norovirus', 'foodPoisoning']],
  ])('kills nobody who has %s', conditions => {
    const { p } = byTheBed({ health: 1, hydration: 50 }, conditions)
    p.answer(labels => labels.indexOf(NAP))
    expect(p.over).toBe(false)
    expect(p.state.stats.health).toBeGreaterThan(0)
  })

  it('makes norovirus an hour shorter', () => {
    const { p, nap } = byTheBed({ hydration: 90 }, ['norovirus'])
    expect(nap.hint).toContain('an hour sooner')
    const { noroUntil } = sysOf(p.state)
    p.answer(labels => labels.indexOf(NAP))
    expect(sysOf(p.state).noroUntil).toBe(noroUntil - 60)
  })
})
