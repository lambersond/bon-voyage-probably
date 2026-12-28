/** @jest-environment node */
import { sysOf } from '../context'
import { deckAt, distances, lookup, tileAt, tileOf } from '../grid'
import { watchAt } from '../minute'
import { timeAt } from '../time'
import {
  atStairs,
  awake,
  onDeck,
  toStairs,
  type Player,
} from '@/test-utils/player'
import type { GameState, Npc, Spot } from '../types'

const deckOf = ({ state }: Player) => deckAt(state.ship, state.player).number

const remarks = (p: Player) =>
  p.events.flatMap(e => (e.t === 'toast' ? [e.text] : []))

/** Walks up to some stairs, and takes them. */
function climb(p: Player, { x, y }: Spot) {
  const isBelow = (atX: number, atY: number) => atX === x && atY === y + 1
  while (!isBelow(p.state.player.x, p.state.player.y)) {
    p.go(p.toward(isBelow)!.dir!)
  }
  p.act({ t: 'move', dir: 'up' })
}

const stairsTo = ({ ship, player }: GameState, number: number) =>
  ship.stairs.find(
    s =>
      deckAt(ship, s.to).number === number &&
      deckAt(ship, s) === deckAt(ship, player),
  )!

/** Reads to the end, and gives this answer. */
function reply(p: Player, label: string) {
  const said: string[] = []
  while (p.state.dialogue) {
    said.push(p.state.dialogue.pages[p.state.dialogue.page]!)
    p.answer(labels => labels.indexOf(label))
  }
  return said.join(' ')
}

describe('the rope at the stairs to the restricted area', () => {
  it('asks once, and lets everybody through', () => {
    const p = onDeck(10)
    const down = stairsTo(p.state, 11)
    climb(p, down)
    reply(p, 'Stay up here')
    expect(deckOf(p)).toBe(10)
    p.act({ t: 'move', dir: 'up' })
    expect(p.state.dialogue).toBeDefined()
    reply(p, 'Step over the rope')
    expect(deckOf(p)).toBe(11)
    p.act({ t: 'move', dir: 'up' })
    expect(deckOf(p)).toBe(10)
    p.act({ t: 'move', dir: 'up' })
    expect(p.state.dialogue).toBeUndefined()
    expect(deckOf(p)).toBe(11)
  })

  it('does not hang between the decks below', () => {
    const p = onDeck(11)
    climb(p, stairsTo(p.state, 12))
    expect(p.state.dialogue).toBeUndefined()
    expect(deckOf(p)).toBe(12)
  })

  it.each([1, 2])('tells the truth about what is below, at pace %i', pace => {
    const p = onDeck(10)
    p.state = { ...p.state, pace }
    const { ship } = p.state
    const [on11, on12, on14] = [11, 12, 14].map(number => {
      const { to } = ship.stairs.find(
        s => deckAt(ship, s.to).number === number,
      )!
      return watchAt(p.state, to).every
    })
    climb(p, stairsTo(p.state, 11))
    const said = reply(p, 'Stay up here')
    expect(said).toContain(`every ${on11} minutes on deck 11`)
    expect(said).toContain(`every ${on12} minutes on deck 12`)
    expect(said).toContain(
      on14 === 1 ? 'every minute on deck 14' : 'every 2 minutes on deck 14',
    )
  })
})

describe('the rope and the sticker', () => {
  it('says what a sticker is good for, or who has one', () => {
    const [without, withOne] = [[], ['sticker' as const]].map(bag => {
      const p = onDeck(10)
      climb(p, stairsTo(p.state, 11))
      p.state = { ...p.state, bag, dialogue: undefined, phase: 'explore' }
      p.act({ t: 'move', dir: 'up' })
      return p.state.dialogue!.choices.at(-1)!.hint
    })
    expect(without).toContain('A visitor sticker halves the suspicion. Ask ')
    expect(withOne).toBe('Even though your sticker halves the suspicion')
  })
})

/** What the rope says to somebody with this on their list. */
function ropeAt(id: string, clock: number, pace = 2) {
  const p = onDeck(10)
  climb(p, stairsTo(p.state, 11))
  // Not every goal is called on the list what it is called in the rules.
  const goal = { label: 'Find out', hint: '', opensAt: 0, points: 0 }
  const goals = [{ ...goal, id, status: 'open' as const }]
  p.state = { ...p.state, clock, goals, pace, dialogue: undefined }
  p.state.phase = 'explore'
  p.act({ t: 'move', dir: 'up' })
  const { choices, pages } = p.state.dialogue!
  return { pages, hint: choices.map(q => q.hint).join(' ') }
}

describe('the rope and the list', () => {
  it('says what will be over by the time that somebody is back', () => {
    expect(ropeAt('lunch', timeAt(13)).pages.at(-1)).toBe(
      'Your list says: Find out, by 1:45 PM. That leaves 45 minutes.',
    )
    expect(ropeAt('lunch', timeAt(12)).pages).toHaveLength(2)
    expect(ropeAt('lunch', timeAt(12, 40)).pages).toHaveLength(2)
    expect(ropeAt('lunch', timeAt(12, 50)).pages).toHaveLength(3)
    expect(ropeAt('lunch', timeAt(12), 1).pages).toHaveLength(3)
    expect(ropeAt('lunch', timeAt(14)).pages).toHaveLength(2)
  })

  it('names the goal that is over first, of those that are still open', () => {
    const p = onDeck(10)
    climb(p, stairsTo(p.state, 11))
    const goals = (['trivia', 'show', 'lunch'] as const).map(id => ({
      id,
      label: id,
      hint: '',
      opensAt: 0,
      points: 0,
      status: id === 'lunch' ? ('done' as const) : ('open' as const),
    }))
    const clock = timeAt(13, 30)
    p.state = { ...p.state, clock, goals, pace: 1, dialogue: undefined }
    p.state.phase = 'explore'
    p.act({ t: 'move', dir: 'up' })
    expect(p.state.dialogue!.pages.at(-1)).toContain('Your list says: show,')
  })

  it('says how long that is', () => {
    const hints = [1, 2, 3, 4].map(pace => ropeAt('swim', 600, pace).hint)
    expect(hints.map(hint => hint.split(' to deck')[0])).toEqual([
      'About an hour',
      'About half an hour',
      'About 20 minutes',
      'About 15 minutes',
    ])
  })
})

describe('the stairs', () => {
  it('smell of food, for whoever comes near them for the first time', () => {
    const p = atStairs('walk')
    p.state = { ...p.state, clock: p.state.clock + 10 }
    for (const dir of ['left', 'right'] as const) p.act({ t: 'move', dir })
    const smells = remarks(p).filter(text => /real food/.test(text))
    expect(smells).toHaveLength(1)
  })

  it('smell of it a little later, if somebody else is talking', () => {
    const p = awake('walk')
    sysOf(p.state).flags.hushUntil = 2000
    toStairs(p, 10)
    const smells = () => remarks(p).filter(text => /real food/.test(text))
    expect(smells()).toEqual([])
    sysOf(p.state).flags.hushUntil = 0
    for (const dir of ['left', 'right'] as const) p.act({ t: 'move', dir })
    expect(smells()).toHaveLength(1)
  })

  it('cannot be barred by a crowd at the other end', () => {
    const p = onDeck(10)
    const { ship } = p.state
    const { to } = stairsTo(p.state, 9)
    const steps = distances(lookup(ship), tileOf(ship, to))
    const near = [...steps.keys()].filter(
      at =>
        steps[at]! >= 0 && steps[at]! < 3 && at < ship.decks[1]!.y * ship.width,
    )
    const npcs = ship.npcs.map((npc, i): Npc => {
      const at = near[i]
      if (at === undefined) return npc
      const { width } = ship
      const spot = { x: at % width, y: Math.floor(at / width) }
      return { ...npc, ...spot, undead: 'roaming', home: spot }
    })
    p.state = { ...p.state, ship: { ...ship, npcs } }
    p.act({ t: 'move', dir: 'up' })
    expect(deckOf(p)).toBe(9)
    const { player, ship: after } = p.state
    const crowd = after.npcs.slice(0, near.length)
    expect(crowd.every(npc => deckAt(after, npc).number === 9)).toBe(true)
    const taken = [player, ...after.npcs].map(at => tileOf(after, at))
    expect(new Set(taken).size).toBe(taken.length)
  })

  it('come with a remark about each deck, the first time', () => {
    const p = atStairs('walk')
    for (let n = 0; n < 4; n++) p.act({ t: 'move', dir: 'up' })
    // Nobody else has anything to say today, not even the rope.
    const { flags, ...sys } = sysOf(p.state)
    const quiet = { ...sys, sched: [], flags: { ...flags, rope: 1 } }
    p.state = { ...p.state, sys: quiet }
    for (const number of [10, 11, 12, 14]) climb(p, stairsTo(p.state, number))
    const lines = [/have no windows/, /carpet/, /cardboard/, /breathing/]
    expect(
      lines.map(line => remarks(p).filter(text => line.test(text)).length),
    ).toEqual([1, 1, 1, 1])
  })
})

describe('the stairs up from deck 14', () => {
  it('are one floor longer than the signs say', () => {
    const p = onDeck(14)
    climb(p, stairsTo(p.state, 12))
    expect(remarks(p)).toContainEqual(expect.stringContaining('two flights'))
    climb(p, stairsTo(p.state, 11))
    climb(p, stairsTo(p.state, 12))
    const { length } = remarks(p).filter(text => text.includes('two flights'))
    expect(length).toBe(1)
  })
})

describe('the linen lift', () => {
  it('goes from the laundry to the stairs on the main deck, one way', () => {
    const p = onDeck(14)
    const lift = stairsTo(p.state, 9)
    expect(tileAt(p.state.ship, lift.x, lift.y)).toBe('lift')
    climb(p, lift)
    expect(deckOf(p)).toBe(9)
    expect(remarks(p)).toContainEqual(expect.stringContaining('forty towels'))
    p.act({ t: 'move', dir: 'up' })
    expect(deckOf(p)).toBe(10)
  })
})
