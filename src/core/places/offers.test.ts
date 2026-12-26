/** @jest-environment node */
import { SYMPTOMS } from '../content'
import { sysOf } from '../context'
import { step } from '../engine'
import { DIRS, isWalkable, STEP } from '../grid'
import { timeAt } from '../time'
import { awake, Player } from '@/test-utils/player'
import type { GameState } from '../types'

/** Minutes that a tap or a short talk may take while a countdown is running. */
const QUICK = 3

/** Someone who needs everything there is, and one thing most of all. */
function inAHurry(
  seed: string,
  clock: number,
  kind: 'toilet' | 'fee' = 'toilet',
): GameState {
  const { state } = awake(seed)
  const sys = sysOf(state)
  return {
    ...state,
    clock,
    conditions: ['norovirus', kind === 'fee' ? 'bitten' : 'urgent'],
    stats: { health: 50, hydration: 80, suspicion: 40, money: 200 },
    bag: ['ice'],
    urgent: { label: 'Hurry', minutesLeft: 60 },
    sys: {
      ...sys,
      sched: [],
      noroDone: true,
      noroUntil: clock + 300,
      flags: { rival: 1 },
      urgent: { kind, until: clock + 60 },
    },
  }
}

/**
 * Open answers, at anything on the ship, that take longer than that, and what
 * comes of them.
 */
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
    return choices
      .map(({ label, disabled }, i) => ({
        label,
        disabled,
        ...step(p.state, { t: 'choose', i }),
      }))
      .filter(
        ({ disabled, state }) =>
          !disabled && state.clock - p.state.clock > QUICK,
      )
  })

describe('what people and things offer', () => {
  it.each(['hurry-1', 'hurry-2', 'hurry-3'])(
    'is never slow while a countdown is running: %s',
    seed => {
      const noon = slowAnswers(inAHurry(seed, timeAt(12)))
      const evening = slowAnswers(inAHurry(seed, timeAt(17)))
      expect([...noon, ...evening].map(({ label }) => label)).toEqual([])
    },
  )

  it('may be slow for somebody bitten, if it costs something', () => {
    const from = inAHurry('hurry-1', timeAt(17), 'fee')
    const slow = slowAnswers(from)
    expect(slow.map(({ label }) => label)).toEqual(
      expect.arrayContaining([
        'Get patched up',
        'Ask to be treated',
        'Wait to be seen',
      ]),
    )
    for (const { state, events } of slow) {
      expect(state.stats.money).toBeLessThan(from.stats.money)
      expect(state.conditions).not.toContain('bitten')
      // They are cured before the time passes.
      const texts = events.flatMap(e => (e.t === 'toast' ? e.text : []))
      expect(texts).not.toContain(SYMPTOMS[40])
    }
  })
})
