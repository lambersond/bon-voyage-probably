/** @jest-environment node */
import { sysOf } from '../context'
import { paceOf, watchAt } from './trespass'
import { awake, onDeck, type Player } from '@/test-utils/player'
import type { GameState } from '../types'

const NIGHT = { conditions: ['dark'] } satisfies Partial<GameState>
const STICKER = { bag: ['sticker'] } satisfies Partial<GameState>

/** What half an hour adds to the suspicion of somebody who stands still. */
function stay(p: Player, changes: Partial<GameState> = {}) {
  p.state = { ...p.state, ...changes }
  // Nobody comes by with a clipboard.
  sysOf(p.state).flags.counted = 1
  const { suspicion } = p.state.stats
  for (let n = 0; n < 6; n++) p.act({ t: 'wait' })
  return p.state.stats.suspicion - suspicion
}

const remarks = (p: Player) =>
  p.events.flatMap(e => (e.t === 'toast' ? [e.text] : []))

describe('the restricted area', () => {
  it('builds suspicion below deck 10, twice as fast on every deck', () => {
    const gained = [11, 12, 14].map(number => stay(onDeck(number)))
    expect(gained).toEqual([7, 15, 30])
  })

  it('does not begin before that', () => {
    const p = onDeck(10)
    expect(stay(p)).toBe(-1)
    expect(watchAt(p.state, p.state.ship.spawn)).toEqual({ every: 0 })
  })

  it('counts half for somebody with a sticker', () => {
    const gained = [11, 12, 14].map(number => stay(onDeck(number), STICKER))
    expect(gained).toEqual([3, 7, 15])
  })

  it('counts half for somebody in a crew jumpsuit, and half again with both', () => {
    const suit = stay(onDeck(14), { bag: ['overalls'] })
    const both = stay(onDeck(14), { bag: ['sticker', 'overalls'] })
    expect([suit, both]).toEqual([15, 7])
  })

  it('gives twice the time to whoever takes a minute for every step', () => {
    const gained = [1, 4].map(pace =>
      [11, 12, 14].map(number => stay(onDeck(number), { pace })),
    )
    expect(gained).toEqual([
      [3, 7, 15],
      [7, 15, 30],
    ])
  })

  it('has no eyes in the dark', () => {
    expect(stay(onDeck(14), NIGHT)).toBe(-1)
  })

  it('does not notice anybody in the laundry', () => {
    const p = onDeck(14)
    const washers = p.props('washer')
    for (let n = 0; n < 60 && p.here() !== 'laundry'; n++) p.approach(washers)
    expect(watchAt(p.state, p.state.player)).toEqual({
      every: 0,
      blind: 'laundry',
    })
    expect(stay(p)).toBe(-1)
  })

  it('may be a single room up there, where a sticker is enough', () => {
    const p = awake('deck')
    const { ship } = p.state
    const rooms = ship.rooms.map(r => ({
      ...r,
      isOffLimits: r.kind === 'playerCabin',
    }))
    p.state = {
      ...p.state,
      ship: { ...ship, rooms },
      sys: { ...sysOf(p.state), sched: [] },
    }
    expect(stay(p)).toBe(7)
    expect(stay(p, STICKER)).toBe(-1)
  })

  it('feels like being watched, until somebody comes to count the crew', () => {
    const p = onDeck(12)
    for (let n = 0; n < 12 && !p.state.dialogue; n++) p.act({ t: 'wait' })
    expect(remarks(p).slice(0, 2)).toEqual([
      expect.stringContaining('vacation shoes'),
      expect.stringContaining('A door opens'),
    ])
    expect(p.state.dialogue!.pages[0]).toContain('a clipboard')
  })

  it('says so a little later, if somebody else has just said something', () => {
    const p = onDeck(12)
    sysOf(p.state).flags.hushUntil = p.state.clock + 18
    for (let n = 0; n < 5; n++) p.act({ t: 'wait' })
    expect(remarks(p)).toEqual([expect.stringContaining('vacation shoes')])
  })
})

describe('paceOf', () => {
  it('says how fast people notice', () => {
    expect([4, 1].map(every => paceOf(every))).toEqual([
      'Suspicion: +1 every 4 min',
      'Suspicion: +1 every minute',
    ])
  })
})
