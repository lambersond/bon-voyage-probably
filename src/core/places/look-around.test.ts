/** @jest-environment node */
import { FIRST_LOOKS, PROP_TEXT } from '../content'
import { sysOf } from '../context'
import { onDeck, visit, type Player } from '@/test-utils/player'
import type { IncidentId, RoomKind } from '../types'

const toasts = ({ events }: Player) =>
  events.flatMap(e => (e.t === 'toast' ? [e.text] : []))

/** Walks into a room of this kind, and stays for a few minutes. */
function enter(p: Player, kind: RoomKind) {
  const spots = p.state.ship.rooms
    .filter(r => r.kind === kind)
    .map(r => ({ x: r.x + 1, y: r.y + 1 }))
  for (let n = 0; n < 200 && p.here() !== kind; n++) p.approach(spots)
  for (let n = 0; n < 2; n++) p.act({ t: 'wait' })
}

describe('a room of the crew', () => {
  it('shows something the first time, and only then', () => {
    const p = onDeck(11)
    for (let n = 0; n < 2; n++) enter(p, 'mess')
    expect(toasts(p).filter(text => text === FIRST_LOOKS.mess)).toHaveLength(1)
  })

  it('has to wait while the player is in a hurry', () => {
    const p = onDeck(11)
    sysOf(p.state).urgent = { kind: 'wave', until: 2000 }
    enter(p, 'mess')
    expect(toasts(p)).not.toContain(FIRST_LOOKS.mess)
    sysOf(p.state).urgent = undefined
    p.act({ t: 'wait' })
    expect(toasts(p)).toContain(FIRST_LOOKS.mess)
  })

  it('has something for every kind that there is down there', () => {
    const { ship } = onDeck(14).state
    const below = ship.rooms.filter(r => r.y >= ship.decks[2]!.y)
    const kinds = new Set(below.map(({ kind }) => kind))
    expect([...kinds].filter(kind => !FIRST_LOOKS[kind]).toSorted()).toEqual([
      'corridor',
      'restroom',
    ])
  })
})

/** What the board says, twice, on a day when this is due. */
function read(id: IncidentId) {
  const p = onDeck(11)
  const sys = { ...sysOf(p.state), sched: [{ id, from: 1300, to: 1400 }] }
  p.state = { ...p.state, sys }
  return [0, 1].map(() => visit(p, p.props('rota', 'mess')).said)
}

describe('the duty board', () => {
  it('knows what the day will bring, and says so once', () => {
    const [first, second] = read('iceberg')
    expect(first).toContain('WHO TELLS THE CAPTAIN ABOUT THE ICE?')
    expect(second).not.toContain('WHO TELLS THE CAPTAIN')
  })

  it('has a line for a day without anything', () => {
    const [first] = read('wrongDoor')
    expect(PROP_TEXT.rota!.some(line => first!.startsWith(line))).toBe(true)
  })
})
