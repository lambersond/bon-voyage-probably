/** @jest-environment node */
import { sysOf, type Ctx, type Scheduled } from '../context'
import { timeAt } from '../time'
import { recommend } from './zombies'
import { awake, type Player } from '@/test-utils/player'
import type { GameState, TileKind } from '../types'

const HOLD_STILL = 'Hold still'

/** What can be said to the news, if it comes at all. */
function answers(
  change: (p: Player) => Partial<GameState>,
  flags: Record<string, number> = {},
) {
  const p = awake('deck')
  const sched: Scheduled[] = [{ id: 'zombies', from: 0, to: timeAt(14) }]
  const until = timeAt(15)
  p.state = {
    ...p.state,
    clock: timeAt(13),
    sys: {
      ...sysOf(p.state),
      sched,
      lastIncident: 0,
      darkUntil: until,
      flags,
    },
    ...change(p),
  }
  p.act({ t: 'wait' })
  return p.state.dialogue?.choices.map(({ label }) => label)
}

const standingOn = (kind: TileKind) => (p: Player) => ({
  player: { ...p.state.player, ...p.tiles(kind)[0]! },
})

describe('the news about zombies', () => {
  it('asks people to hold still where that has an effect', () => {
    expect(answers(standingOn('deck'))).toContain(HOLD_STILL)
    expect(answers(standingOn('pool'))).not.toContain(HOLD_STILL)
    expect(answers(() => ({}))).toEqual([
      'Check the sign on your door',
      'Ask if they are zombies',
    ])
  })

  it('does not ask those who had the shrimp themselves', () => {
    const choices = answers(standingOn('deck'), { shrimp: 1 })
    expect(choices).toEqual(['Keep moving', 'Ask if they are zombies'])
  })

  it('waits until the speakers have power', () => {
    expect(answers(() => ({ conditions: ['dark'] }))).toBeUndefined()
  })
})

/** What is planned after somebody has had the shrimp. */
const plansAt = (clock: number, sched: Scheduled[] = []) => {
  const c = { s: { clock }, y: { sched } } as Ctx
  recommend(c)
  return c.y.sched
}

describe('whoever eats the shrimp', () => {
  const to = timeAt(21)

  it('starts an outbreak an hour later, unless one comes sooner', () => {
    const from = timeAt(12)
    expect(plansAt(timeAt(11))).toEqual([{ id: 'zombies', from, to }])
    const [soon, late] = [timeAt(11, 30), timeAt(14)].map(time =>
      plansAt(timeAt(11), [{ id: 'zombies', from: time, to }]),
    )
    expect(soon).toEqual([{ id: 'zombies', from: timeAt(11, 30), to }])
    expect(late).toEqual([{ id: 'zombies', from, to }])
  })

  it('keeps nobody up at night', () => {
    expect(plansAt(timeAt(20, 30))).toEqual([])
  })
})
