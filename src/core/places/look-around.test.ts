/** @jest-environment node */
import { FIRST_LOOKS, PROP_TEXT } from '../content'
import { sysOf } from '../context'
import { awake, onDeck, visit, type Player } from '@/test-utils/player'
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

/** The same day with every door open, and with nobody who counts the crew. */
function unlocked(p: Player) {
  const { ship } = p.state
  const { flags, ...sys } = sysOf(p.state)
  const rooms = ship.rooms.map(room => ({ ...room, locked: false }))
  p.state = {
    ...p.state,
    ship: { ...ship, rooms },
    sys: { ...sys, sched: [], flags: { ...flags, counted: 1 } },
  }
  return p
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

  it('shows something else in every kind of room', () => {
    const p = unlocked(onDeck(14))
    for (const kind of ['boilers', 'laundry'] as const) {
      enter(p, kind)
      expect(toasts(p)).toContain(FIRST_LOOKS[kind])
    }
  })

  it('shows nothing in an office where guests may be', () => {
    const p = unlocked(awake('deck'))
    enter(p, 'crew')
    expect(p.here()).toBe('crew')
    expect(toasts(p)).not.toContain(FIRST_LOOKS.crew)
  })

  it('is seen a little later if somebody else is talking', () => {
    const p = onDeck(11)
    sysOf(p.state).flags.hushUntil = 2000
    enter(p, 'mess')
    expect(toasts(p)).not.toContain(FIRST_LOOKS.mess)
    sysOf(p.state).flags.hushUntil = 0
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
  it.each([
    ['iceberg', 'WHO WANTS TO TELL THE CAPTAIN ABOUT THE ICE?'],
    ['rogueWave', 'BIG WAVE COMING.'],
    ['dodgyShrimp', 'THE OLD SHRIMP HAS GONE UP TO THE BUFFET.'],
    ['powerLoss', 'THE NEW BUTTON TURNS OFF ALL THE LIGHTS.'],
  ] as const)('knows of what is due, and says so once: %s', (id, line) => {
    const said = read(id).map(text => text.includes(line))
    expect(said).toEqual([true, false])
  })

  it('knows a guest who is on file, and nothing of what is over', () => {
    const boards = [40, 60].map(suspicion => {
      const p = onDeck(11)
      const over = { id: 'iceberg' as const, from: 300, to: 400 }
      const sys = { ...sysOf(p.state), sched: [over] }
      p.state = { ...p.state, sys, stats: { ...p.state.stats, suspicion } }
      return visit(p, p.props('rota', 'mess')).said
    })
    expect(boards.join(' ')).not.toContain('ABOUT THE ICE')
    expect(boards.map(said => said.includes('SEEN THIS GUEST?'))).toEqual([
      false,
      true,
    ])
  })

  it('has a line for a day without anything', () => {
    const [first] = read('wrongDoor')
    expect(PROP_TEXT.rota!.some(line => first!.startsWith(line))).toBe(true)
  })
})
