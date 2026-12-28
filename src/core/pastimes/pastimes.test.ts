/** @jest-environment node */
import { LOW_HEALTH } from '../constants'
import { sysOf } from '../context'
import { step } from '../engine'
import { isWater } from '../grid'
import { timeAt } from '../time'
import { PASTIMES } from './constants'
import { awake, restSpots, settleDown, type Player } from '@/test-utils/player'
import type { ConditionId, GameState, PastimeId } from '../types'

const IDS = Object.keys(PASTIMES) as PastimeId[]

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
  settleDown(p, id)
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

const isIn = ({ ship, player }: GameState) => isWater(ship, player.x, player.y)

/** Swims to another tile of the pool, next to this one. */
function stroke(p: Player) {
  const { ship, player } = p.state
  const { dir } = p.toward(
    (x, y) => isWater(ship, x, y) && (x !== player.x || y !== player.y),
  )!
  p.act({ t: 'move', dir: dir! })
}

function getOut(p: Player) {
  const { ship } = p.state
  while (isIn(p.state)) {
    const { dir } = p.toward((x, y) => !isWater(ship, x, y))!
    p.act({ t: 'move', dir: dir! })
  }
}

describe('pastimes', () => {
  it.each(IDS)('lets a minute pass at a time: %s', id => {
    const p = settled(id)
    expect(p.state.pastime).toMatchObject({ id, minutes: 0 })
    const { clock, player } = p.state
    wait(p, 3)
    expect(p.state.clock).toBe(clock + 3)
    expect(p.state.pastime).toMatchObject({ id, minutes: 3 })
    expect(p.state.player).toEqual(player)
  })

  it.each(IDS)('knows the thing it is done on: %s', id => {
    const p = settled(id)
    const { x, y } = p.state.pastime!.at
    expect(restSpots(p, id).some(q => q.x === x && q.y === y)).toBe(true)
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

  it.each<[string, ConditionId[], number, number]>([
    ['three times as fast as walking about', [], 90, 6],
    ['just as well in the dark', ['dark'], 90, 6],
    ['nobody who is ill', ['foodPoisoning'], 90, 0],
    ['nobody who is dry', [], 49, 0],
  ])('heals %s', (_, conditions, hydration, gained) => {
    const p = settled('deckChair')
    const later = p.state.clock + 60
    p.state = {
      ...p.state,
      conditions,
      stats: { ...p.state.stats, health: 50, hydration },
      sys: { ...sysOf(p.state), darkUntil: later, foodUntil: later },
    }
    wait(p, 30)
    expect(p.state.stats.health).toBe(50 + gained)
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
      text: 'Your mouth feels like carpet. Find water.',
    })
  })

  it.each([
    ['the call at ten', timeAt(22), {}],
    ['the last call', timeAt(23, 15), {}],
    ['low health', timeAt(21, 1), { health: 26, hydration: 10 }],
  ] as const)('gets the player up for %s', (_, at, stats) => {
    const p = settled('chair')
    p.state = {
      ...p.state,
      clock: at - 1,
      stats: { ...p.state.stats, ...stats },
      sys: { ...sysOf(p.state), hurt: 9 },
    }
    wait(p, 1)
    expect(p.state.clock).toBe(at)
    expect(p.state.pastime).toBeUndefined()
    while (p.state.dialogue) p.act({ t: 'advance' })
    expect(p.state.pastime).toBeUndefined()
  })

  it('takes no more than a step into the water to swim', () => {
    const p = settled('poolside', { pace: 1 })
    const { clock, player } = p.state
    p.act({ t: 'move', dir: player.facing })
    const { x, y } = p.state.player
    expect(isIn(p.state)).toBe(true)
    expect(p.state.pastime).toMatchObject({
      id: 'swim',
      at: { x, y },
      minutes: 1,
    })
    getOut(p)
    expect(p.state.clock).toBe(clock + 2)
  })

  it('goes on with every stroke, until the swimmer gets out', () => {
    const p = settled('swim')
    const { clock } = p.state
    wait(p, 3)
    for (let n = 0; n < 4; n++) stroke(p)
    const { x, y } = p.state.player
    expect(p.state.clock).toBe(clock + 3)
    expect(p.state.pastime).toMatchObject({ at: { x, y }, minutes: 3 })
    getOut(p)
    expect(p.state.pastime).toBeUndefined()
  })

  it('goes on for a swimmer after a talk, and after a warning if they do', () => {
    const p = settled('swim')
    p.state = { ...p.state, clock: timeAt(22) - 1 }
    wait(p, 1)
    expect(p.state.pastime).toBeUndefined()
    while (p.state.dialogue) p.act({ t: 'advance' })
    expect(p.state.pastime?.id).toBe('swim')

    p.state = { ...p.state, clock: timeAt(23, 15) - 1 }
    wait(p, 1)
    expect(p.state.pastime).toBeUndefined()
    wait(p, 1)
    expect(p.state.clock).toBe(timeAt(23, 15) + 1)
    expect(p.state.pastime?.id).toBe('swim')
  })

  it('is no walk on the open deck', () => {
    const p = settled('swim')
    p.state = { ...p.state, goals: [{ ...sunset(p)[0]!, id: 'laps' }] }
    for (let n = 0; n < 100; n++) stroke(p)
    expect(p.state.goals[0]!.status).toBe('open')
  })

  it('does not go on for a swimmer who has had the last warning', () => {
    const p = settled('swim')
    p.state = {
      ...p.state,
      pastime: undefined,
      stats: { ...p.state.stats, health: LOW_HEALTH, hydration: 10 },
    }
    stroke(p)
    expect(p.state.pastime).toBeUndefined()
    p.state = {
      ...p.state,
      stats: { ...p.state.stats, hydration: 90 },
    }
    stroke(p)
    expect(p.state.pastime?.id).toBe('swim')
  })

  it('does not keep a swimmer clean who gets out now and then', () => {
    const p = settled('swim')
    p.state = {
      ...p.state,
      outbreak: 20,
      sys: { ...sysOf(p.state), germs: 0, cleanUntil: 0 },
    }
    for (let n = 0; n < 4; n++) {
      wait(p, 8)
      getOut(p)
      settleDown(p, 'swim')
    }
    expect(sysOf(p.state).germs).toBe(600)
  })

  it('has something else to say each time', () => {
    const remarks = [timeAt(9), timeAt(9, 1), timeAt(9, 2)].map(clock => {
      const p = settled('railing')
      p.state = { ...p.state, clock }
      p.events = []
      wait(p, 4)
      return p.events.find(e => e.t === 'toast')?.text
    })
    expect(new Set(remarks).size).toBe(3)
  })

  it.each([
    [
      'at the railing',
      'railing',
      (p: Player) => p.act({ t: 'interact' }),
      [{ t: 'toast', text: "You try to relax. The clock won't let you." }],
    ],
    ['in the water', 'swim', (p: Player) => stroke(p), []],
  ] as const)('is not for people with somewhere to be: %s', (...row) => {
    const [, id, goOn, told] = row
    const p = settled(id)
    p.state = {
      ...p.state,
      pastime: undefined,
      urgent: { label: 'Get to a toilet', minutesLeft: 9 },
      sys: { ...sysOf(p.state), urgent: { kind: 'toilet', until: 999 } },
    }
    p.events = []
    goOn(p)
    expect(p.state.pastime).toBeUndefined()
    expect(p.events.filter(e => e.t === 'toast')).toEqual(told)
  })

  it('says once from when on it counts, to whoever is early', () => {
    const p = settled('railing', { clock: timeAt(18, 30) })
    p.state = { ...p.state, goals: sunset(p) }
    p.events = []
    for (let n = 0; n < 4; n++) p.act({ t: 'interact' })
    expect(p.events.filter(e => e.t === 'toast')).toEqual([
      {
        t: 'toast',
        text: "Too early. This won't count toward your list before 6:45 PM.",
      },
    ])
  })

  it('counts for a goal in as many parts as it takes', () => {
    const p = settled('railing', { clock: timeAt(18, 30) })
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
    expect(later.events).toContainEqual({
      t: 'toast',
      text: 'Missed: Watch the sunset from the railing',
    })
  })

  it('is missed once there is no time left to finish it', () => {
    const p = settled('railing', { clock: timeAt(19, 40) })
    p.state = { ...p.state, goals: sunset(p) }
    wait(p, 7)
    p.act({ t: 'interact' })
    p.state = { ...p.state, clock: timeAt(20, 2) }
    wait(p, 1)
    expect(p.state.goals[0]!.status).toBe('open')
    wait(p, 1)
    expect(p.state.goals[0]!.status).toBe('missed')
  })
})
