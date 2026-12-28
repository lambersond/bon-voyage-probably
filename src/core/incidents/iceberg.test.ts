/** @jest-environment node */
import { sysOf } from '../context'
import { deckAt } from '../grid'
import { awake, onDeck, toStairs, type Player } from '@/test-utils/player'

/** What happens to somebody in a life jacket who is late for the muster. */
function lateAt(p: Player) {
  const urgent = { kind: 'muster' as const, until: p.state.clock + 1 }
  p.state = {
    ...p.state,
    bag: ['jacket'],
    sys: { ...sysOf(p.state), sched: [], urgent },
    urgent: { label: 'Get to the muster station', minutesLeft: 1 },
  }
  p.act({ t: 'wait' })
  return p.state.dialogue!.pages[0]
}

describe('missing the muster', () => {
  it('ends in the sea, which has to come down the stairs for some', () => {
    expect(lateAt(awake('berg'))).toContain('past a man with a dessert cart')
    for (const number of [10, 14]) {
      expect(lateAt(onDeck(number))).toContain('the sea takes the stairs')
    }
  })
})

/** Somebody who has just been told to go to the muster station. */
function called(number: number, flags: Record<string, number> = {}): Player {
  // On this ship, the way up from the last deck is a long one.
  const p = onDeck(number, 'far')
  const sched = [{ id: 'iceberg' as const, from: 0, to: 2000 }]
  const sys = { ...sysOf(p.state), sched, lastIncident: 0, flags }
  p.state = { ...p.state, sys }
  p.act({ t: 'wait' })
  while (!p.state.urgent) p.answer(() => 0)
  return p
}

const deckOf = ({ state }: Player) => deckAt(state.ship, state.player).number

describe('the way to the muster station', () => {
  it.each([10, 11, 12, 14])(
    'is short enough from deck %i for whoever takes the stairs',
    number => {
      const p = called(number)
      for (const next of [12, 11, 10, 9].filter(up => up < number)) {
        toStairs(p, next)
        p.act({ t: 'move', dir: 'up' })
      }
      expect(deckOf(p)).toBe(9)
      const { ship } = p.state
      const muster = ship.rooms.find(r => r.kind === 'muster')!
      const isThere = (x: number, y: number) =>
        x >= muster.x &&
        x < muster.x + muster.w &&
        y >= muster.y &&
        y < muster.y + muster.h
      while (p.state.urgent && !p.over) p.go(p.toward(isThere)!.dir!)
      expect(p.over).toBe(false)
      expect(sysOf(p.state).flags.mustered).toBe(1)
    },
  )

  it('leaves five more minutes if the ship can brake', () => {
    const [before, after] = [0, 1].map(
      done => called(12, { 'done:part': done }).state.urgent!.minutesLeft,
    )
    expect(after! - before!).toBe(5)
  })
})
