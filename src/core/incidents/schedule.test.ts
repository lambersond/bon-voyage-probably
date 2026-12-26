/** @jest-environment node */
import { TWO_OF_THE_CREW } from '../constants'
import { sysOf, type Scheduled } from '../context'
import { contains, isWalkable } from '../grid'
import { makeRng } from '../rng'
import { timeAt } from '../time'
import { drawIncidents, withOutbreak } from './schedule'
import { awake } from '@/test-utils/player'

/** Someone at the shrimp tower, who gives one answer and then lives on. */
function lunch(answer: string, planned: Scheduled[]) {
  const p = awake('deck')
  const buffet = p.state.ship.rooms.find(r => r.kind === 'buffet')!
  const spot = p
    .tiles('tileFloor')
    .find(({ x, y }) => contains(buffet, x, y) && isWalkable(p.state, x, y))!
  const shrimp: Scheduled = { id: 'dodgyShrimp', from: 0, to: timeAt(22) }
  p.state = {
    ...p.state,
    clock: timeAt(11),
    player: { ...p.state.player, ...spot },
    sys: { ...sysOf(p.state), sched: [...planned, shrimp], lastIncident: 0 },
  }
  while (p.state.clock < timeAt(17) && !p.over) {
    // Whoever stands around all day would not live to see it.
    const stats = { ...p.state.stats, health: 100, hydration: 100 }
    p.state = { ...p.state, stats }
    if (p.state.dialogue) {
      p.answer((labels, open) =>
        labels.includes(answer) ? labels.indexOf(answer) : open.at(-1)!,
      )
    } else p.act({ t: 'wait' })
  }
  return p.events.flatMap(e => (e.t === 'incident' ? e.id : []))
}

/** The day without what an outbreak changes. */
const restOf = (day: Scheduled[]) =>
  day.filter(({ id }) => id !== 'zombies' && id !== 'dodgyShrimp')

describe('an outbreak', () => {
  const zombies: Scheduled = {
    id: 'zombies',
    from: timeAt(14),
    to: timeAt(21),
  }

  it('comes on top of every third day or so', () => {
    const days = Array.from({ length: 300 }, (_, i) => `menu-${i}`)
    const usual = days.map(seed => drawIncidents(makeRng(seed)))
    const planned = days.map((seed, i) => withOutbreak(usual[i]!, seed))
    const outbreaks = planned.filter(day => day.some(q => q.id === 'zombies'))
    expect(outbreaks.length).toBeGreaterThan(80)
    expect(outbreaks.length).toBeLessThan(130)
    expect(
      outbreaks.filter(day => !day.some(q => q.id === 'dodgyShrimp')),
    ).toEqual([])
    expect(planned.map(day => restOf(day))).toEqual(
      usual.map(day => restOf(day)),
    )
  })

  it('comes to those who leave the shrimp where it is', () => {
    expect(lunch('Politely decline', [zombies])).toContain('zombies')
  })

  it('does not come once the shrimp is in the trash', () => {
    const seen = lunch('Tip the tower into the trash', [zombies])
    expect(seen).toEqual(['dodgyShrimp'])
  })

  it('is what comes of eating the shrimp, on any day', () => {
    expect(lunch('Eat the shrimp', [])).toContain('zombies')
    expect(lunch('Politely decline', [])).toEqual(['dodgyShrimp'])
  })
})

describe('two of the crew', () => {
  it('wait until a countdown is over', () => {
    const p = awake('deck')
    const until = p.state.clock + 4
    p.state = {
      ...p.state,
      stats: { ...p.state.stats, suspicion: 100 },
      urgent: { label: 'Get to a toilet', minutesLeft: 4 },
      sys: { ...sysOf(p.state), urgent: { kind: 'toilet', until } },
    }
    const areHere = () => p.state.dialogue?.speaker === TWO_OF_THE_CREW
    for (let n = 0; n < 20 && !areHere(); n++) {
      p.act(p.state.dialogue ? { t: 'advance' } : { t: 'wait' })
    }
    expect(areHere()).toBe(true)
    expect(p.state.clock).toBeGreaterThanOrEqual(until)
  })
})
