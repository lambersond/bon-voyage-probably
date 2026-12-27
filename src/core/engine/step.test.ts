/** @jest-environment node */
import { PACES } from '../constants'
import { deckAt, DIRS, isWalkable, STEP } from '../grid'
import { createGame } from './create-game'
import { step } from './step'
import { EXPERT, playDay, playRandom, SENSIBLE } from '@/test-utils/bot'
import { atStairs, awake, Player } from '@/test-utils/player'
import type { Action } from '../types'

function freeze(value: unknown) {
  if (typeof value !== 'object' || value === null || Object.isFrozen(value)) {
    return
  }
  Object.freeze(value)
  for (const v of Object.values(value)) freeze(v)
}

describe('step', () => {
  it.each(DIRS)('turns, bumps and steps %s as promised', dir => {
    const before = awake('walk').state
    const { x, y } = before.player
    const [dx, dy] = STEP[dir]
    const turned = step(before, { t: 'face', dir })
    expect(turned.state.clock).toBe(before.clock)
    expect(turned.state.player).toEqual({ x, y, facing: dir })
    const moved = step(before, { t: 'move', dir })
    if (isWalkable(before, x + dx, y + dy)) {
      expect(moved.state.player).toMatchObject({ x: x + dx, y: y + dy })
      expect(moved.events[0]).toEqual({ t: 'moved' })
    } else {
      expect(moved.state.clock).toBe(before.clock)
      expect(moved.events).toEqual([{ t: 'bumped' }])
      expect(moved.state.player).toEqual({ x, y, facing: dir })
      const again = step(moved.state, { t: 'move', dir })
      expect(again.state).toBe(moved.state)
    }
  })

  it('takes the stairs, and has whoever is at the end step aside', () => {
    const p = atStairs('walk')
    const { ship } = p.state
    const { to } = ship.stairs[0]!
    const npc = { ...ship.npcs[0]!, ...to }
    p.state = { ...p.state, ship: { ...ship, npcs: [npc] } }
    const used = step(p.state, { t: 'interact' })
    p.act({ t: 'move', dir: 'up' })
    expect(used.state).toEqual(p.state)
    expect(p.state.player).toEqual({ ...to, facing: 'down' })
    const [moved] = p.state.ship.npcs
    expect(moved).toMatchObject({ home: to })
    expect(deckAt(ship, moved!)).toBe(deckAt(ship, to))
    expect(Math.abs(moved!.x - to.x) + Math.abs(moved!.y - to.y)).toBe(1)
  })

  it.each(PACES)('takes a minute for %i of its steps', steps => {
    const p = awake('walk')
    p.act({ t: 'pace', steps })
    expect(p.state.pace).toBe(steps)
    const { clock, player } = p.state
    const dir = DIRS.find(d =>
      isWalkable(p.state, player.x + STEP[d][0], player.y + STEP[d][1]),
    )!
    const back = DIRS.find(d => STEP[d][0] === -STEP[dir][0] && d !== dir)!
    const clocks = Array.from({ length: 12 }, (_, i) => {
      p.act({ t: 'move', dir: i % 2 === 0 ? dir : back })
      return p.state.clock - clock
    })
    expect(clocks).toEqual(clocks.map((_, i) => Math.floor((i + 1) / steps)))
  })

  it('keeps the pace that a countdown was made for', () => {
    const { state } = awake('walk')
    const urgent = { label: 'Get to a toilet', minutesLeft: 9 }
    expect(step(state, { t: 'pace', steps: 4 }).state.pace).toBe(4)
    for (const steps of [state.pace, 0, 5, 1.5, Number.NaN]) {
      expect(step(state, { t: 'pace', steps }).state).toBe(state)
    }
    const hurried = { ...state, urgent }
    expect(step(hurried, { t: 'pace', steps: 4 }).state).toBe(hurried)
  })

  it('ignores nonsense', () => {
    const state = createGame('junk')
    const junk = [
      JSON.parse('null'),
      undefined,
      {},
      { t: 'choose', i: 0 },
      { t: 'choose', i: -1 },
      { t: 'choose', i: Number.NaN },
      { t: 'choose' },
      { t: 'move', dir: 'up' },
      { t: 'move', dir: '__proto__' },
      { t: 'fly' },
    ] as Action[]
    for (const a of junk) expect(step(state, a).state).toBe(state)
    const open = awake('junk').state
    const wrong = [
      { t: 'move', dir: 'constructor' },
      { t: 'move' },
      { t: 'choose', i: 0 },
      { t: 'advance' },
    ] as Action[]
    for (const a of wrong) expect(step(open, a).state).toBe(open)
  })

  it('never changes its input', () => {
    const differ: string[] = []
    for (let i = 0; i < 24; i++) {
      const start = createGame(`pure-${i}`)
      freeze(start)
      const p = new Player(start)
      p.onStep = (before, action, after) => {
        const again = step(before, action)
        if ((again.state === before) !== (after === before)) {
          differ.push(`pure-${i}: ${p.log.length}`)
        }
        if (p.log.length % 25 === 0) expect(again.state).toEqual(after)
        freeze(after)
      }
      if (i % 3 > 0) playRandom(p, i + 1)
      else playDay(p, SENSIBLE, i + 1)
      expect(p.over).toBe(true)
    }
    expect(differ).toEqual([])
  })

  it('is fast enough to call on every tile', () => {
    const p = new Player(createGame('fast'))
    playDay(p, EXPERT, 1)
    const rounds = 20
    const start = performance.now()
    for (let n = 0; n < rounds; n++) {
      let state = createGame('fast')
      for (const a of p.log) state = step(state, a).state
    }
    const milliseconds = performance.now() - start
    expect(milliseconds / (rounds * p.log.length)).toBeLessThan(1)
  })
})
