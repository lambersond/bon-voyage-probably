/** @jest-environment node */
import { LOCK_TEXT, PINS } from '../content/lock-text'
import { sysOf } from '../context'
import { createGame } from '../engine'
import { favorsOf, LOST } from '../favors'
import { deckAt, doorsTo } from '../grid'
import { answerTo } from '@/test-utils/pick-lock'
import { awake, awakeOn, onDeck, visit, Player } from '@/test-utils/player'
import type { GameState, Room } from '../types'

const spotOf = ({ width }: GameState['ship'], at: number) => ({
  x: at % width,
  y: Math.floor(at / width),
})

/** Somebody with a fork, on a day without incidents. */
function withFork(p: Player, changes: Partial<GameState> = {}) {
  const sys = { ...sysOf(p.state), sched: [], darkUntil: 10_000 }
  p.state = { ...p.state, bag: ['fork'], sys, ...changes }
  return p
}

const lockedOn = (s: GameState, deck: number, test: (r: Room) => boolean) =>
  s.ship.rooms.filter(
    r => r.locked && deckAt(s.ship, r).number === deck && test(r),
  )

const isEmpty = (s: GameState) => (room: Room) =>
  !s.ship.npcs.some(n => n.roomId === room.id)

/** Cabins that are locked, with nobody in them, but not the one of the keys. */
function emptyCabins(s: GameState): Room[] {
  const cabins = new Set(favorsOf(s).map(f => f.cabinId))
  return lockedOn(
    s,
    9,
    r => r.kind === 'cabin' && isEmpty(s)(r) && !cabins.has(r.id),
  )
}

/** Days with such a cabin on the deck where they begin. */
const SEEDS = Array.from({ length: 80 }, (_, n) => `fork-${n}`).filter(
  seed => emptyCabins(createGame(seed)).length > 0,
)

/** Walks up to a door, and tries it. */
function toDoor(p: Player, room: Room) {
  const [door] = doorsTo(p.state.ship, room.id)
  const spot = spotOf(p.state.ship, door!)
  for (let n = 0; n < 400 && !p.approach([spot]); n++);
}

/** Somebody with a fork, and a cabin to try it on. */
function atCabin(changes: Partial<GameState> = {}, seed = SEEDS[0]!) {
  const p = withFork(awake(seed), changes)
  const [room] = emptyCabins(p.state)
  toDoor(p, room!)
  return { p, room: room! }
}

const pageOf = ({ state }: Player) => {
  const { page = 0, pages = [] } = state.dialogue ?? {}
  return pages[page] ?? ''
}

const choose = (p: Player, label: string) =>
  p.answer(labels => labels.indexOf(label))

/** Reads on until there is something to choose. */
function readOn(p: Player) {
  const read: string[] = []
  while (p.state.dialogue) {
    const { choices, page, pages } = p.state.dialogue
    read.push(pages[page]!)
    if (page === pages.length - 1 && choices.length > 0) return read
    p.act({ t: 'advance' })
  }
  return read
}

/** Moves one pin after the other, and says what there was to read. */
function pick(p: Player, answer = answerTo) {
  const read = readOn(p)
  for (let n = 0; n < 20 && p.state.dialogue; n++) {
    const push = answer(pageOf(p))
    if (push) choose(p, push)
    else p.answer((_, open) => open[0]!)
    read.push(...readOn(p))
  }
  return read
}

const wrongAnswer = (page: string) => {
  const right = answerTo(page)
  return right && PINS.find(({ answer }) => answer !== right)!.answer
}

const lockOf = ({ state }: Player, { id }: Room) =>
  state.ship.rooms.find(r => r.id === id)!.locked

describe('a locked door', () => {
  it('says once a day what would fit the keyhole', () => {
    const { p, room } = atCabin({ bag: [] })
    expect(readOn(p)).toContain(LOCK_TEXT.keyhole)
    toDoor(p, room)
    expect(readOn(p)).not.toContain(LOCK_TEXT.keyhole)
  })

  it('opens for whoever listens to the pins', () => {
    const failed = SEEDS.flatMap(seed => {
      const { p, room } = atCabin({}, seed)
      const { suspicion } = p.state.stats
      choose(p, 'Pick the lock')
      const read = pick(p)
      const isLoud = p.state.stats.suspicion > suspicion + 10
      const isOpen = !lockOf(p, room) && read.includes(LOCK_TEXT.open)
      return isOpen && !isLoud ? [] : [seed]
    })
    expect(failed).toEqual([])
  })

  it('makes a noise at every mistake, until the fork breaks', () => {
    const { p, room } = atCabin()
    const before = p.state.stats.suspicion
    choose(p, 'Pick the lock')
    const read = pick(p, wrongAnswer)
    expect(read).toEqual(
      expect.arrayContaining([...LOCK_TEXT.scrapes, LOCK_TEXT.broken]),
    )
    expect(read.filter((page, n) => page === read[n + 1])).toEqual([])
    expect(p.state.stats.suspicion).toBe(before + 9)
    expect(p.state.bag).toEqual([])
    expect(lockOf(p, room)).toBe(true)
  })

  it('makes no noise that anybody would ask about in the dark', () => {
    const { p } = atCabin({ conditions: ['dark'] })
    const before = p.state.stats.suspicion
    choose(p, 'Pick the lock')
    pick(p, wrongAnswer)
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(before)
  })

  it('keeps the pins that are done for later', () => {
    const { p, room } = atCabin()
    choose(p, 'Pick the lock')
    choose(p, answerTo(pageOf(p))!)
    choose(p, 'Put the fork away')
    expect(p.state.phase).toBe('explore')
    toDoor(p, room)
    choose(p, 'Pick the lock')
    expect(pageOf(p)).toMatch(/^Pin 2 of 2\. /)
  })

  it('has somebody walk by at some of them', () => {
    const heard = SEEDS.flatMap(seed => {
      const { p } = atCabin({}, seed)
      choose(p, 'Pick the lock')
      const before = p.state.clock
      const read = pick(p)
      const minutes = p.state.clock - before
      return read.includes(LOCK_TEXT.steps) ? [minutes] : []
    })
    expect(heard.length).toBeGreaterThan(SEEDS.length * 0.1)
    expect(heard.length).toBeLessThan(SEEDS.length * 0.4)
    // Two pins, and the plan on the wall in between.
    expect(new Set(heard)).toEqual(new Set([12]))
  })

  it('has them come back for whoever has walked away', () => {
    const seed = SEEDS.find(name => {
      const { p } = atCabin({}, name)
      choose(p, 'Pick the lock')
      return pick(p).includes(LOCK_TEXT.steps)
    })
    const { p, room } = atCabin({}, seed)
    choose(p, 'Pick the lock')
    choose(p, answerTo(pageOf(p))!)
    expect(readOn(p)).toEqual([LOCK_TEXT.steps])
    choose(p, 'Put the fork away')
    toDoor(p, room)
    choose(p, 'Pick the lock')
    expect(readOn(p)).toEqual([LOCK_TEXT.again])
    choose(p, 'Read the fire plan')
    readOn(p)
    choose(p, 'Put the fork away')
    toDoor(p, room)
    choose(p, 'Pick the lock')
    expect(pageOf(p)).toMatch(/^Pin 2 of 2\. /)
  })

  it('explains the answers at the first one, and their price later', () => {
    const { p, room } = atCabin()
    const hints = () => p.state.dialogue!.choices.map(({ hint }) => hint)
    choose(p, 'Pick the lock')
    expect(hints().slice(0, 3)).toEqual(PINS.map(({ hint }) => hint))
    choose(p, 'Put the fork away')
    const sys = sysOf(p.state)
    const flags = { ...sys.flags, opened: 1 }
    p.state = { ...p.state, sys: { ...sys, flags } }
    toDoor(p, room)
    choose(p, 'Pick the lock')
    expect(new Set(hints().slice(0, 3))).toEqual(
      new Set(['1 minute. If it is wrong: +3 suspicion']),
    )
  })

  it('stays shut while somebody is in the cabin', () => {
    const p = withFork(
      awakeOn(
        s =>
          lockedOn(s, 9, r => r.kind === 'cabin' && !isEmpty(s)(r)).length > 0,
      ),
    )
    const [room] = lockedOn(
      p.state,
      9,
      r => r.kind === 'cabin' && !isEmpty(p.state)(r),
    )
    toDoor(p, room!)
    expect(p.state.dialogue!.choices.map(q => q.label)).not.toContain(
      'Pick the lock',
    )
  })

  it('has somebody look up from their desk', () => {
    const p = withFork(
      awakeOn(s => lockedOn(s, 9, r => r.kind === 'crew').length > 0),
    )
    const [room] = lockedOn(p.state, 9, r => r.kind === 'crew')
    toDoor(p, room!)
    expect(readOn(p)[0]).toBe(LOCK_TEXT.denied)
    expect(p.state.dialogue!.choices[0]!.hint).toContain('+8 suspicion')
    choose(p, 'Pick the lock')
    expect(pick(p).join(' ')).toContain('We have a bell.')
    expect(lockOf(p, room!)).toBe(false)
  })

  it('shows what somebody hides, with or without their keys', () => {
    const p = withFork(awakeOn(s => favorsOf(s).some(f => f.cabinId)))
    const favor = favorsOf(p.state).find(f => f.cabinId)!
    const room = p.state.ship.rooms.find(r => r.id === favor.cabinId)!
    toDoor(p, room)
    choose(p, 'Pick the lock')
    expect(pick(p)).toContain(LOST[favor.id]!.secret!.text)
    expect(p.earned('inspection')).toBe(false)
  })

  it('has something else behind every one of the first few doors', () => {
    const p = withFork(onDeck(11))
    const rooms = lockedOn(p.state, 11, r => r.kind === 'bunks')
    expect(rooms.length).toBeGreaterThan(1)
    const finds = rooms.map(room => {
      p.state = { ...p.state, bag: ['fork'] }
      toDoor(p, room)
      choose(p, 'Pick the lock')
      return pick(p).at(-1)!
    })
    expect(new Set(finds).size).toBe(rooms.length)
    expect(finds[0]).toContain('TREVOR')
  })
})

describe('the buffet', () => {
  it('has forks, one at a time', () => {
    const p = awake('fork')
    const { offered } = visit(p, p.props('buffetCounter'), 'Pocket a bent fork')
    expect(offered).toContain('Pocket a bent fork')
    expect(p.state.bag).toEqual(['fork'])
    expect(visit(p, p.props('buffetCounter'), 'Walk on by').offered).toContain(
      'Walk on by',
    )
    expect(p.state.bag).toEqual(['fork'])
  })
})
