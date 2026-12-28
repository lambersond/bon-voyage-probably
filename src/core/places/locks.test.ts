/** @jest-environment node */
import { PROP_TEXT } from '../content'
import { LOCK_TEXT, PINS } from '../content/lock-text'
import { sysOf } from '../context'
import { createGame } from '../engine'
import { ERRANDS, favorsOf, LOST } from '../favors'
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

const suspect = (p: Player, suspicion: number) => {
  p.state = { ...p.state, stats: { ...p.state.stats, suspicion } }
}

/** At a lock on this deck, just when somebody comes along. */
function heardOn(deck: number) {
  for (const seed of SEEDS) {
    const p = withFork(onDeck(deck, seed))
    const [room] = lockedOn(p.state, deck, isEmpty(p.state))
    if (!room) continue
    toDoor(p, room)
    choose(p, 'Pick the lock')
    choose(p, answerTo(pageOf(p))!)
    if (readOn(p).includes(LOCK_TEXT.steps)) return p
  }
  throw new Error('Nobody ever comes along')
}

describe('a locked door', () => {
  it('says once a day what would fit the keyhole', () => {
    const { p, room } = atCabin({ bag: [] })
    expect(readOn(p)).toContain(LOCK_TEXT.keyhole)
    toDoor(p, room)
    expect(readOn(p)).not.toContain(LOCK_TEXT.keyhole)
  })

  it('has no advice for whoever has had a fork', () => {
    const p = withFork(awake(SEEDS[0]!), { bag: [] })
    visit(p, p.props('buffetCounter'), 'Pocket a bent fork')
    p.state = { ...p.state, bag: [] }
    toDoor(p, emptyCabins(p.state)[0]!)
    expect(readOn(p)).not.toContain(LOCK_TEXT.keyhole)
  })

  it('opens for whoever listens to the pins', () => {
    const days = SEEDS.map(seed => {
      const { p, room } = atCabin({}, seed)
      const { clock } = p.state
      const { money, suspicion } = p.state.stats
      choose(p, 'Pick the lock')
      const read = pick(p)
      return {
        isOpen: !lockOf(p, room) && read.includes(LOCK_TEXT.open),
        minutes: p.state.clock - clock,
        found: p.state.stats.money - money,
        // It fades by a point every half hour.
        cost: p.state.stats.suspicion - suspicion,
      }
    })
    expect(days.filter(({ isOpen }) => !isOpen)).toEqual([])
    // Two pins, and at some doors the plan on the wall in between.
    expect(new Set(days.map(q => q.minutes))).toEqual(new Set([2, 12]))
    const [honest, thieves] = [false, true].map(isRich =>
      days.filter(({ found }) => found > 0 === isRich).map(q => q.cost),
    )
    expect(Math.max(...honest!)).toBe(0)
    expect(Math.min(...thieves!)).toBeGreaterThanOrEqual(9)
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

  it('takes a new fork for as many mistakes as the first one', () => {
    const { p, room } = atCabin()
    choose(p, 'Pick the lock')
    pick(p, wrongAnswer)
    visit(p, p.props('buffetCounter'), 'Pocket a bent fork')
    toDoor(p, room)
    choose(p, 'Pick the lock')
    choose(p, wrongAnswer(pageOf(p))!)
    expect(p.state.bag).toEqual(['fork'])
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
    expect(p.state.dialogue!.choices[0]!.hint).toMatch(/^1 pin, a minute\. /)
    choose(p, 'Pick the lock')
    expect(pageOf(p)).toMatch(/^Pin 2 of 2\. /)
  })

  it('has somebody walk by at one in four', () => {
    const { state } = atCabin().p
    const days = Array.from({ length: 1000 }, (_, n) => {
      const p = new Player({ ...state, seed: `steps-${n}` })
      choose(p, 'Pick the lock')
      choose(p, answerTo(pageOf(p))!)
      return pageOf(p)
    })
    const heard = days.filter(page => page === LOCK_TEXT.steps).length
    expect(Math.abs(heard / days.length - 0.25)).toBeLessThan(0.04)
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

  it('is seen half the time by whoever comes along', () => {
    const { state } = heardOn(11)
    const costs = Array.from({ length: 200 }, (_, rng) => {
      const p = new Player({ ...state, sys: { ...sysOf(state), rng } })
      choose(p, 'Keep going')
      return p.state.stats.suspicion - state.stats.suspicion
    })
    expect(new Set(costs)).toEqual(new Set([0, 15]))
    const seen = costs.filter(cost => cost === 15).length
    expect(Math.abs(seen / costs.length - 0.5)).toBeLessThan(0.1)
  })

  it('has nobody walk by in the dark', () => {
    const read = SEEDS.slice(0, 30).flatMap(seed => {
      const { p } = atCabin({ conditions: ['dark'] }, seed)
      choose(p, 'Pick the lock')
      return pick(p)
    })
    expect(read).toContain(LOCK_TEXT.open)
    expect(read).not.toContain(LOCK_TEXT.steps)
  })

  it('makes no noise where the crew knows the player', () => {
    const p = withFork(onDeck(11))
    const sys = sysOf(p.state)
    const errands = sys.errands.map(e => ({
      ...e,
      step: ERRANDS[e.id]!.steps.length,
    }))
    p.state = { ...p.state, sys: { ...sys, errands } }
    toDoor(p, lockedOn(p.state, 11, isEmpty(p.state))[0]!)
    const { suspicion } = p.state.stats
    choose(p, 'Pick the lock')
    pick(p, wrongAnswer)
    expect(p.state.bag).toEqual([])
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(suspicion)
  })

  it('has no time for the plan on the wall during a countdown', () => {
    const { state } = heardOn(11)
    const isShut = [undefined, { kind: 'wave' as const, until: 2000 }].map(
      urgent => {
        const p = new Player({ ...state, sys: { ...sysOf(state), urgent } })
        choose(p, 'Put the fork away')
        p.act({ t: 'interact' })
        choose(p, 'Pick the lock')
        const [plan] = p.state.dialogue!.choices
        expect(plan!.label).toBe('Read the fire plan')
        return !!plan!.disabled
      },
    )
    expect(isShut).toEqual([false, true])
  })

  it('can wait for as long as somebody reads the plan on the wall', () => {
    const p = heardOn(14)
    const { clock, stats } = p.state
    choose(p, 'Read the fire plan')
    expect(p.state.clock).toBe(clock + 10)
    expect(p.state.stats.suspicion).toBeLessThanOrEqual(stats.suspicion)
  })

  it('is left behind when they walk the player up to the guests', () => {
    const p = withFork(onDeck(11))
    toDoor(p, lockedOn(p.state, 11, isEmpty(p.state))[0]!)
    suspect(p, 57)
    choose(p, 'Pick the lock')
    choose(p, wrongAnswer(pageOf(p))!)
    readOn(p)
    choose(p, 'Apologize and fill out a form')
    expect(readOn(p).at(-1)).toContain('HELLO I AM ALLOWED')
    expect(p.state.phase).toBe('explore')
    expect(deckAt(p.state.ship, p.state.player).number).toBe(10)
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
      new Set(["1 minute. If it's wrong: +3 suspicion"]),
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
    expect(PROP_TEXT.officeDoor).toContain(readOn(p)[0])
    expect(p.state.dialogue!.choices[0]!.hint).toContain('+8 suspicion')
    // They speak first, whatever is in the file.
    suspect(p, 55)
    choose(p, 'Pick the lock')
    const costs: number[] = []
    p.onStep = (before, _, after) => {
      costs.push(after.stats.suspicion - before.stats.suspicion)
    }
    const read = pick(p)
    expect(Math.max(...costs)).toBe(8)
    const click = read.findIndex(page => page.startsWith('Click. It opens.'))
    expect(read[click + 1]).toContain('We have a doorbell.')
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
    const found: string[][] = []
    const finds = rooms.map(room => {
      p.state = { ...p.state, bag: ['fork'] }
      toDoor(p, room)
      choose(p, 'Pick the lock')
      const last = pick(p).at(-1)!
      found.push(p.state.bag)
      return last
    })
    expect(new Set(finds).size).toBe(rooms.length)
    expect(finds[0]).toContain('TREVOR')
    expect(found[0]).toEqual(['fork', 'overalls'])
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
