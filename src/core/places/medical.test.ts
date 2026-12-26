/** @jest-environment node */
import { sysOf } from '../context'
import { FEES } from '../zombies'
import { awake } from '@/test-utils/player'
import type { ConditionId, Stats } from '../types'

const PATCH_UP = 'Get patched up'
const TREAT = 'Ask to be treated'

/** Someone who talks to the medic in this state. */
function atTheMedic(stats: Partial<Stats>, conditions: ConditionId[] = []) {
  const p = awake('patient')
  for (let n = 0; n < 200 && !p.approach(p.npc('doctor')); n++) {
    while (p.state.dialogue) p.answer((_, open) => open.at(-1)!)
  }
  while (p.state.dialogue) p.answer((_, open) => open.at(-1)!)
  const until = p.state.clock + 80
  const sys = { ...sysOf(p.state), noroUntil: until, foodUntil: until }
  p.state = {
    ...p.state,
    conditions,
    stats: { ...p.state.stats, money: 100, ...stats },
    sys: { ...sys, sched: [], dashAt: 0 },
  }
  p.act({ t: 'interact' })
  const { choices } = p.state.dialogue!
  const hintOf = (label: string) => choices.find(q => q.label === label)?.hint
  const ask = (label: string) => {
    p.answer(labels => labels.indexOf(label))
  }
  return { p, hintOf, ask }
}

describe('the medic', () => {
  it('patches up even those who are almost gone', () => {
    const { p, ask } = atTheMedic({ health: 5, hydration: 0 }, ['norovirus'])
    expect(p.state.stats.health).toBeLessThan(5)
    ask(PATCH_UP)
    expect(p.over).toBe(false)
    expect(p.state.stats.health).toBeGreaterThan(5)
  })

  it('halves norovirus', () => {
    const { p, hintOf, ask } = atTheMedic({}, ['norovirus'])
    expect(hintOf(TREAT)).toContain('Halves')
    const left = sysOf(p.state).noroUntil - p.state.clock
    const { clock } = p.state
    ask(TREAT)
    expect(sysOf(p.state).noroUntil).toBe(clock + Math.floor(left / 2))
  })

  it('charges for asking, which is what helps after a bite', () => {
    const { p, ask } = atTheMedic({ money: 40 }, ['bitten'])
    ask('Ask what this will cost')
    expect(p.state.stats.money).toBe(40 - FEES.asking)
    expect(p.state.conditions).toEqual([])
  })

  it('ends food poisoning', () => {
    const { p, hintOf, ask } = atTheMedic({}, ['foodPoisoning'])
    expect(hintOf(TREAT)).toContain('Ends')
    ask(TREAT)
    expect(p.state.conditions).toEqual([])
  })
})
