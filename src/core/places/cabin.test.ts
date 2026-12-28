/** @jest-environment node */
import { LOCK_TEXT, PINS } from '../content/lock-text'
import { sysOf } from '../context'
import { SAFE } from './constants'
import { answerTo } from '@/test-utils/pick-lock'
import { awake, visit } from '@/test-utils/player'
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
      hint: 'Too thirsty to sleep. Drink first',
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

describe('the safe in the wardrobe', () => {
  const PICK = 'Pick the lock on the safe'

  it('is a lock to practice on, with a fork next to it', () => {
    const p = awake('safe')
    const wardrobe = p.props('wardrobe', 'playerCabin')
    visit(p, wardrobe, 'Take the bent fork', 'Too orange')
    const { stats } = p.state
    const read: string[] = []
    p.onStep = ({ dialogue }) => {
      if (dialogue) read.push(dialogue.pages[dialogue.page]!)
    }
    while (!p.state.dialogue) p.approach(wardrobe)
    while (p.state.dialogue) {
      const { page, pages } = p.state.dialogue
      const right = answerTo(pages[page]!)
      const wrong = PINS.find(({ answer }) => answer !== right)!.answer
      const wanted = new Set([
        PICK,
        read.includes(LOCK_TEXT.alone) ? right : wrong,
      ])
      p.answer((labels, open) => open.find(i => wanted.has(labels[i]))!)
    }
    expect(read).toContain(LOCK_TEXT.alone)
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(stats.suspicion)
    expect(p.state.stats.money).toBe(stats.money + 20)
    expect(p.state.bag).toEqual(['fork'])
    // The fork is as good as new.
    expect(sysOf(p.state).flags.bends).toBe(0)
    expect(visit(p, wardrobe).offered).not.toContain(PICK)
  })

  it('says how many pins are left to do', () => {
    const p = awake('safe')
    const wardrobe = p.props('wardrobe', 'playerCabin')
    visit(p, wardrobe, 'Take the bent fork', 'Too orange')
    sysOf(p.state).flags[`pin:${SAFE}`] = 1
    while (!p.state.dialogue) p.approach(wardrobe)
    const pick = p.state.dialogue.choices.find(({ label }) => label === PICK)
    expect(pick!.hint).toMatch(/^1 pin, a minute\. /)
  })

  it('has only the one fork', () => {
    const p = awake('safe')
    const wardrobe = p.props('wardrobe', 'playerCabin')
    visit(p, wardrobe, 'Take the bent fork', 'Too orange')
    p.state = { ...p.state, bag: [] }
    const { offered } = visit(p, wardrobe, 'Too orange')
    expect(offered).toEqual(['Wear the life jacket', 'Too orange'])
  })
})
