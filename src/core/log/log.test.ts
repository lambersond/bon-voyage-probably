/** @jest-environment node */
import { abandonRun } from '../endings'
import { createGame, step } from '../engine'
import { MAX_ACTIONS, MAX_LOG_BYTES } from './constants'
import { dailySeed, decodeActions, encodeActions, replay } from './log'
import { playDay, playRandom, SENSIBLE, whims } from '@/test-utils/bot'
import { Player } from '@/test-utils/player'
import type { Action } from '../types'

const NULL = JSON.parse('null')

const ALL: Action[] = [
  ...(['up', 'down', 'left', 'right'] as const).flatMap((dir): Action[] => [
    { t: 'move', dir },
    { t: 'face', dir },
  ]),
  { t: 'interact' },
  { t: 'advance' },
  { t: 'wait' },
  ...Array.from({ length: 10 }, (_, i): Action => ({ t: 'choose', i })),
]

describe('log', () => {
  it('round-trips any list of actions', () => {
    const whim = whims(5)
    for (let n = 0; n < 300; n++) {
      const list: Action[] = []
      while (list.length < n) {
        const a = ALL[Math.floor(whim() * ALL.length)]!
        const times = whim() < 0.4 ? Math.floor(whim() * 40) + 1 : 1
        for (let k = 0; k < times; k++) list.push(a)
      }
      const text = encodeActions(list)
      expect(decodeActions(text)).toEqual(list)
      expect(encodeActions(decodeActions(text))).toBe(text)
    }
    expect(decodeActions('')).toEqual([])
  })

  it('refuses junk, huge counts and odd spellings', () => {
    const bad = [
      'x',
      'r1',
      'r0',
      'r01',
      '5r',
      'rr',
      'r2r2',
      'r-3',
      'r 3',
      'r99999',
      'r999999999999999999999',
      'r1e9',
      'K',
      '\u0000',
      'r3\n',
      '<script>',
      'r8000u',
      'ru'.repeat(MAX_LOG_BYTES),
      'ru'.repeat(MAX_ACTIONS / 2) + 'r',
    ]
    for (const log of bad) {
      expect(() => decodeActions(log)).toThrow()
      const r = replay('seed', log)
      expect(r.ok).toBe(false)
      expect(r.error).toBeTruthy()
      expect(r.result).toBeUndefined()
      expect(r.achievements).toEqual([])
    }
    for (const log of [NULL, undefined, 3, {}, ['r']] as unknown as string[]) {
      expect(replay('seed', log).ok).toBe(false)
    }
    for (const seed of [NULL, '', 7, {}, 'x'.repeat(201)] as unknown[]) {
      expect(replay(seed as string, 'r').ok).toBe(false)
    }
    expect(() => encodeActions([{ t: 'choose', i: 10 }])).toThrow()
    expect(() => encodeActions([{ t: 'choose', i: 1.5 }])).toThrow()
  })

  it('replays to exactly what was played', () => {
    for (let i = 0; i < 60; i++) {
      const seed = `replay-${i}`
      const p = new Player(createGame(seed))
      if (i % 2 === 1) playRandom(p, i + 1)
      else playDay(p, SENSIBLE, i + 1)
      const log = encodeActions(p.log)
      const r = replay(seed, log)
      expect(r.ok).toBe(true)
      expect(r.state).toEqual(p.state)
      expect(r.result).toEqual(p.state.result)
      expect(r.achievements).toEqual(
        p.events.flatMap(e => (e.t === 'achievement' ? [e.id] : [])),
      )
      expect(new Set(r.achievements).size).toBe(r.achievements.length)
      expect(log.length).toBeLessThan(MAX_LOG_BYTES / 2)
      expect(p.log.length).toBeLessThan(MAX_ACTIONS / 2)

      expect(replay(seed, log + (log.endsWith('z') ? 'a' : 'z')).ok).toBe(false)
      const half = p.log.slice(0, p.log.length >> 1)
      const cut = replay(seed, encodeActions(half))
      expect(cut.ok).toBe(true)
      expect(cut.result).toBeUndefined()
      const left = abandonRun(cut.state!)
      expect(left.outcome).toBe('abandoned')
      expect(left.score).toBeGreaterThanOrEqual(0)
    }
  })

  it('refuses padding with actions that do nothing', () => {
    const p = new Player(createGame('padding'))
    while (p.state.phase === 'dialogue') p.act({ t: 'advance' })
    const { facing } = p.state.player
    const other = facing === 'up' ? 'down' : 'up'
    const turn: Action = { t: 'face', dir: facing }
    const start = p.log
    expect(replay('padding', encodeActions(start)).ok).toBe(true)
    for (const extra of [
      [turn],
      [{ t: 'advance' }],
      [{ t: 'choose', i: 0 }],
      [{ t: 'face', dir: other }, turn, turn],
    ] as Action[][]) {
      const log = encodeActions([...start, ...extra])
      expect(replay('padding', log)).toMatchObject({
        ok: false,
        error: 'An action did nothing',
      })
    }
    const fidget = encodeActions([...start, { t: 'face', dir: other }, turn])
    expect(replay('padding', fidget).ok).toBe(true)
  })

  it('continues a run saved as JSON', () => {
    const p = new Player(createGame('saved'))
    playDay(p, SENSIBLE, 9)
    let state = createGame('saved')
    for (const [i, a] of p.log.entries()) {
      if (i % 50 === 0) {
        const saved = JSON.stringify(state)
        state = JSON.parse(saved)
      }
      state = step(state, a).state
    }
    expect(state).toEqual(p.state)
  })

  it('replays the worst case quickly', () => {
    const p = new Player(createGame('slow'))
    while (p.state.phase === 'dialogue') p.act({ t: 'advance' })
    const start = performance.now()
    const r = replay('slow', 'a3' + 'ew'.repeat(MAX_ACTIONS / 2 - 2))
    expect(r.ok).toBe(true)
    expect(performance.now() - start).toBeLessThan(3000)
  })

  it('names the daily seed by date only', () => {
    expect(dailySeed('2026-12-23')).toBe(dailySeed('2026-12-23T23:59:59Z'))
    expect(dailySeed('2026-12-24')).not.toBe(dailySeed('2026-12-23'))
    expect(() => dailySeed('today')).toThrow()
  })
})
