/** @jest-environment node */
import { sysOf } from '../context'
import { step } from '../engine'
import { timeAt } from '../time'
import { awake, type Player, type Spot } from '@/test-utils/player'
import type { GameState, PastimeId } from '../types'

const WAYS: Record<PastimeId, [(p: Player) => Spot[], answer?: string]> = {
  railing: [p => p.tiles('railing')],
  swim: [p => p.tiles('pool'), 'Go for a swim'],
  poolside: [p => p.tiles('pool'), 'Sit on the edge'],
  deckChair: [p => p.props('deckChair'), 'Lie down'],
  chair: [p => p.props('chair'), 'Just sit'],
}

/** A player who is well, has things to do another day, and settles down. */
function settled(id: PastimeId, change: Partial<GameState> = {}) {
  const p = awake('restful')
  p.state = {
    ...p.state,
    clock: timeAt(9),
    goals: [],
    stats: { ...p.state.stats, health: 50, hydration: 90 },
    sys: { ...sysOf(p.state), sched: [], dashAt: 0 },
    ...change,
  }
  const [spots, answer = ''] = WAYS[id]
  for (let n = 0; n < 200 && !p.state.pastime; n++) {
    if (p.state.phase === 'dialogue') {
      p.answer(labels => Math.max(0, labels.indexOf(answer)))
    } else {
      p.approach(spots(p))
    }
  }
  return p
}

const wait = (p: Player, minutes: number) => {
  for (let n = 0; n < minutes; n++) p.act({ t: 'wait' })
}

const sunset = (p: Player): GameState['goals'] => [
  {
    id: 'sunset',
    label: 'Watch the sunset',
    hint: '',
    status: 'open',
    opensAt: 0,
    points: p.state.clock,
  },
]

describe('pastimes', () => {
  it.each(Object.keys(WAYS) as PastimeId[])(
    'lets a minute pass at a time: %s',
    id => {
      const p = settled(id)
      expect(p.state.pastime).toMatchObject({ id, minutes: 0 })
      const { clock, player } = p.state
      wait(p, 3)
      expect(p.state.clock).toBe(clock + 3)
      expect(p.state.pastime).toMatchObject({ id, minutes: 3 })
      expect(p.state.player).toEqual(player)
    },
  )

  it('knows the thing it is done on', () => {
    for (const [id, [spots]] of Object.entries(WAYS)) {
      const p = settled(id as PastimeId)
      const { x, y } = p.state.pastime!.at
      expect(spots(p).some(q => q.x === x && q.y === y)).toBe(true)
    }
  })

  it('ends when the player does anything else', () => {
    const { state } = settled('railing')
    const { facing } = state.player
    for (const action of [
      { t: 'interact' },
      { t: 'face', dir: facing },
      { t: 'move', dir: facing },
    ] as const) {
      const after = step(state, action).state
      expect(after.pastime).toBeUndefined()
      expect(after.clock).toBe(state.clock)
    }
    const away = facing === 'up' ? 'down' : 'up'
    expect(step(state, { t: 'move', dir: away }).state.pastime).toBeUndefined()
  })

  it('heals three times as fast as walking about', () => {
    const p = settled('deckChair')
    const before = p.state.stats.health
    wait(p, 30)
    expect(p.state.stats.health).toBe(before + 6)
  })

  it('wakes the player with a warning', () => {
    const p = settled('chair')
    p.state = {
      ...p.state,
      stats: { ...p.state.stats, hydration: 31 },
    }
    wait(p, 12)
    expect(p.state.stats.hydration).toBeGreaterThan(20)
    expect(p.state.pastime).toBeUndefined()
    expect(p.events.at(-1)).toEqual({
      t: 'toast',
      text: 'Your mouth is a carpet. Find water.',
    })
  })

  it('is not for people with somewhere to be', () => {
    const p = settled('railing')
    p.act({ t: 'interact' })
    p.state = {
      ...p.state,
      urgent: { label: 'Get to a toilet', minutesLeft: 9 },
      sys: { ...sysOf(p.state), urgent: { kind: 'toilet', until: 999 } },
    }
    p.act({ t: 'interact' })
    expect(p.state.pastime).toBeUndefined()
    expect(p.events.at(-1)).toMatchObject({ t: 'toast' })
  })

  it('counts for a goal in as many parts as it takes', () => {
    const p = settled('railing', { clock: timeAt(18, 40) })
    p.state = { ...p.state, goals: sunset(p) }
    wait(p, timeAt(18, 45) - p.state.clock - 1)
    expect(p.state.pastime!.goal).toBeUndefined()
    wait(p, 11)
    expect(p.state.pastime!.goal).toEqual({ done: 11, of: 30 })
    p.act({ t: 'interact' })
    p.act({ t: 'interact' })
    expect(p.state.pastime!.goal).toEqual({ done: 11, of: 30 })
    wait(p, 19)
    expect(p.state.goals[0]!.status).toBe('done')
    expect(p.state.phase).toBe('dialogue')
    expect(p.state.pastime).toBeUndefined()
  })

  it('may be finished when it was started in time', () => {
    const late = settled('railing', { clock: timeAt(20) - 40 })
    late.state = { ...late.state, clock: timeAt(20), goals: sunset(late) }
    late.act({ t: 'interact' })
    late.act({ t: 'interact' })
    wait(late, 30)
    expect(late.state.goals[0]!.status).toBe('done')

    const later = settled('railing', { clock: timeAt(20) - 40 })
    later.state = { ...later.state, clock: timeAt(20), goals: sunset(later) }
    later.act({ t: 'interact' })
    wait(later, 1)
    expect(later.state.goals[0]!.status).toBe('missed')
  })
})
