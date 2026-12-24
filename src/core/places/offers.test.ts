/** @jest-environment node */
import { sysOf } from '../context'
import { step } from '../engine'
import { DIRS, isWalkable, STEP } from '../grid'
import { timeAt } from '../time'
import { awake, Player } from '@/test-utils/player'
import type { GameState } from '../types'

/** Minutes that a tap or a short talk may take while a countdown is running. */
const QUICK = 3

/** Someone who needs everything there is, and a toilet most of all. */
function inAHurry(seed: string, clock: number): GameState {
  const { state } = awake(seed)
  const sys = sysOf(state)
  return {
    ...state,
    clock,
    conditions: ['norovirus', 'urgent'],
    stats: { health: 50, hydration: 80, suspicion: 40, money: 200 },
    urgent: { label: 'Get to a toilet', minutesLeft: 60 },
    sys: {
      ...sys,
      sched: [],
      noroDone: true,
      noroUntil: clock + 300,
      flags: { ice: 1, rival: 1 },
      urgent: { kind: 'toilet', until: clock + 60 },
    },
  }
}

/** Open answers, at anything on the ship, that take longer than that. */
const slowAnswers = (from: GameState) =>
  [...from.ship.props, ...from.ship.npcs].flatMap(({ x, y }) => {
    const facing = DIRS.find(dir =>
      isWalkable(from, x - STEP[dir][0], y - STEP[dir][1]),
    )
    if (!facing) return []
    const [dx, dy] = STEP[facing]
    const p = new Player({ ...from, player: { x: x - dx, y: y - dy, facing } })
    p.act({ t: 'interact' })
    const { pages = [], choices = [] } = p.state.dialogue ?? {}
    for (let n = 1; n < pages.length; n++) p.act({ t: 'advance' })
    const minutes = (i: number) =>
      step(p.state, { t: 'choose', i }).state.clock - p.state.clock
    return choices
      .filter(({ disabled }, i) => !disabled && minutes(i) > QUICK)
      .map(({ label }) => label)
  })

describe('what people and things offer', () => {
  it.each(['hurry-1', 'hurry-2', 'hurry-3'])(
    'is never slow while a countdown is running: %s',
    seed => {
      const noon = slowAnswers(inAHurry(seed, timeAt(12)))
      const evening = slowAnswers(inAHurry(seed, timeAt(17)))
      expect([...noon, ...evening]).toEqual([])
    },
  )
})
