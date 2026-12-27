/** @jest-environment node */
import { sysOf, withoutTitle, type Errand } from '../context'
import { deckAt, depthOf } from '../grid'
import { ITEMS } from '../items'
import { addLowerDecks, generateMainDeck, validateShip } from '../ship'
import { ERRAND_POINTS } from './constants'
import { drawErrands } from './draw-errands'
import { drawFavors } from './draw-favors'
import { ERRANDS, ownerOf } from './errands'
import { ERRANDS_ABOVE } from './errands-above'
import { wishOf } from './favors'
import { favorViews, nextOf } from './next'
import { awake } from '@/test-utils/player'
import { fits } from '@/test-utils/text-problems'
import type { GameState, ItemId } from '../types'

const DAYS = Array.from({ length: 150 }, (_, n) => {
  const seed = `errands-${n}`
  const { favors, ship: main } = drawFavors(seed, generateMainDeck(seed))
  const before = addLowerDecks(main)
  const { errands, ship } = drawErrands(seed, before, favors)
  const rows = errands.map(errand => ({ ...errand, def: ERRANDS[errand.id]! }))
  return { seed, before, favors, rows, ship }
})
type Day = (typeof DAYS)[number]

const seedsWhere = (test: (day: Day) => boolean) =>
  DAYS.filter(day => test(day)).map(({ seed }) => seed)

const ALL = Object.entries(ERRANDS)

/** The longest name that somebody may have, without what comes after it. */
function longestName(id: string) {
  const names = DAYS.flatMap(({ ship }) =>
    ship.npcs.flatMap(npc => (npc.id === id ? withoutTitle(npc.name) : [])),
  )
  return names.toSorted((a, b) => b.length - a.length)[0]!
}

const answers = ALL.flatMap(([, { steps }]) =>
  steps.flatMap(step => step.answers),
)

const withNames = (text: string) =>
  text.replaceAll(/\{\w+\}/g, id => longestName(id.slice(1, -1)))

describe('ERRANDS', () => {
  it('fits in the boxes for it, and in the lists', () => {
    const pages = ALL.flatMap(([, { notice, steps, wake }]) => [
      notice,
      ...(wake ? [wake] : []),
      ...steps.flatMap(step => step.pages),
    ])
    const said = answers.flatMap(({ reply, sight }) => [
      ...(reply ?? []),
      ...(sight ? [sight] : []),
    ])
    const all = [...pages, ...said].map(text => withNames(text))
    expect(all.filter(text => !fits(text))).toEqual([])
    expect(new Set(pages).size).toBe(pages.length)
    const labels = [ALL.map(([, def]) => def), answers].flat()
    const long = labels.filter(({ label }) => !fits(label, 36))
    expect(long).toEqual([])
    const hints = answers.flatMap(({ hint }) => hint ?? [])
    expect(hints.filter(text => !fits(text, 64))).toEqual([])
    // Remarks are at most 100 long, with the name of whoever calls.
    const calls = ALL.map(([, { call }]) => call)
    expect(calls.filter(text => !fits(text, 88))).toEqual([])
  })

  it('takes nothing that nobody has given, and leaves nothing behind', () => {
    const bad = ALL.filter(([, { steps }]) => {
      const bag = new Set<ItemId>()
      const isShort = steps.some(({ answers: ways }) =>
        ways.some(({ gives, gets, stays }) => {
          if (gives && !bag.delete(gives)) return true
          if (gets && !stays) bag.add(gets)
          return false
        }),
      )
      bag.delete('fork')
      return isShort || bag.size > 0
    })
    expect(bad.map(([id]) => id)).toEqual([])
  })

  it('only hands out things that nobody would take for something else', () => {
    const things = answers.flatMap(({ gets }) => gets ?? [])
    expect(things.filter(id => ITEMS[id].quality)).toEqual([])
  })

  it('makes friends by the time that it is done', () => {
    const bad = ALL.filter(
      ([, { deck, friendsAfter, steps }]) =>
        friendsAfter < 1 || friendsAfter > steps.length || !ERRAND_POINTS[deck],
    )
    expect(bad).toEqual([])
  })
})

describe('drawErrands', () => {
  it('draws one for each deck of the crew, one of them from above', () => {
    expect(
      seedsWhere(({ rows, ship }) => {
        const decks = rows.map(({ def }) => def.deck).toSorted((a, b) => a - b)
        const below = ship.decks.filter(deck => depthOf(deck) > 0)
        return (
          String(decks) !== String(below.map(({ number }) => number)) ||
          rows.filter(({ id }) => ERRANDS_ABOVE[id]).length !== 1
        )
      }),
    ).toEqual([])
  })

  it('mostly begins with the first of these decks', () => {
    const first = DAYS.flatMap(({ rows }) =>
      rows.flatMap(({ def, id }) => (ERRANDS_ABOVE[id] ? def.deck : [])),
    )
    const share = (deck: number) =>
      first.filter(number => number === deck).length / DAYS.length
    expect(share(11)).toBeGreaterThan(0.4)
    expect(share(11)).toBeLessThan(0.6)
    expect(share(12)).toBeGreaterThan(share(14))
    expect(share(14)).toBeGreaterThan(0.1)
  })

  it('gets to all of them, sooner or later', () => {
    const drawn = new Set(DAYS.flatMap(({ rows }) => rows.map(({ id }) => id)))
    expect([...drawn].toSorted()).toEqual(Object.keys(ERRANDS).toSorted())
  })

  it('has nobody ask for two things', () => {
    expect(
      seedsWhere(({ favors, rows }) => {
        const owners = [
          ...favors.flatMap(({ id }) => wishOf(id)?.owner ?? []),
          ...rows.map(({ def }) => ownerOf(def)),
        ]
        return new Set(owners).size !== owners.length
      }),
    ).toEqual([])
  })

  it('only takes people who are aboard, on decks where they belong', () => {
    expect(
      seedsWhere(({ rows, ship }) =>
        rows.some(({ def, propId }) => {
          const ids = def.steps.flatMap(({ npc }) => npc ?? [])
          const people = ship.npcs.filter(({ id }) => ids.includes(id))
          const thing = ship.props.filter(({ id }) => id === propId)
          return (
            people.length < new Set(ids).size ||
            ![...people, ...thing].some(
              at => deckAt(ship, at).number === def.deck,
            )
          )
        }),
      ),
    ).toEqual([])
  })

  it('has every door open that it leads through, or a fork for it', () => {
    expect(
      seedsWhere(({ rows, ship }) =>
        rows.some(({ def, propId }) => {
          const people = ship.npcs.filter(n =>
            def.steps.some(({ npc }) => npc === n.id),
          )
          const thing = ship.props.find(p => p.id === propId)
          const isRight = (roomId: string, isLocked = false) =>
            (ship.rooms.find(r => r.id === roomId)!.locked ?? false) ===
            isLocked
          if (people.some(({ roomId }) => !isRight(roomId))) return true
          if (!def.thing) return thing !== undefined
          return (
            deckAt(ship, thing!).number !== def.deck ||
            !isRight(thing!.roomId, def.thing.isLocked)
          )
        }),
      ),
    ).toEqual([])
  })

  it('never has anybody break in where somebody is', () => {
    expect(
      seedsWhere(({ rows, ship }) =>
        rows.some(({ def, propId }) => {
          const { roomId } = ship.props.find(p => p.id === propId) ?? {}
          return def.thing?.isLocked && ship.npcs.some(n => n.roomId === roomId)
        }),
      ),
    ).toEqual([])
  })

  it('changes nothing about the ship but a few doors', () => {
    expect(
      seedsWhere(({ before, ship }) => {
        const { rooms, ...rest } = ship
        const { rooms: old, ...others } = before
        const moved = rooms.filter(
          (r, n) => r.id !== old[n]!.id || r.x !== old[n]!.x,
        )
        return (
          moved.length > 0 || JSON.stringify(rest) !== JSON.stringify(others)
        )
      }),
    ).toEqual([])
    expect(DAYS.flatMap(({ ship }) => validateShip(ship))).toEqual([])
  })
})

/** The same day with an errand at one of its steps. */
const at = (s: GameState, { id }: Errand, step: number): GameState => {
  const sys = sysOf(s)
  const errands = sys.errands.map(e =>
    e.id === id ? { ...e, step, isKnown: true } : e,
  )
  return { ...s, sys: { ...sys, errands } }
}

describe('the list', () => {
  it('says where to go next, from wherever the player is', () => {
    const hints = Array.from({ length: 60 }, (_, n) => {
      const { state } = awake(`list-${n}`)
      const stands = [
        state.player,
        ...state.ship.stairs.map(({ to }) => ({ ...state.player, ...to })),
      ]
      return sysOf(state).errands.flatMap(errand =>
        ERRANDS[errand.id]!.steps.flatMap((_step, step) =>
          stands.map(player => {
            const { hint, tiles } = nextOf(
              { ...at(state, errand, step), player },
              errand.id,
            )!
            return { hint, isSomewhere: tiles.length > 0 }
          }),
        ),
      )
    }).flat()
    expect(hints.filter(({ isSomewhere }) => !isSomewhere)).toEqual([])
    const texts = [...new Set(hints.map(({ hint }) => hint))]
    expect(texts.filter(text => !fits(text, 90))).toEqual([])
    expect(texts.filter(text => /[{}]/.test(text))).toEqual([])
    expect(texts.filter(text => text.includes(', deck '))).not.toEqual([])
  })

  it('has them once somebody has said something, and says when it is done', () => {
    const { state } = awake('list-1')
    const [errand] = sysOf(state).errands
    const { deck, label, steps } = ERRANDS[errand!.id]!
    expect(favorViews(state)).toEqual([])
    expect(favorViews(at(state, errand!, 0))).toMatchObject([
      { id: errand!.id, label, status: 'open', points: ERRAND_POINTS[deck] },
    ])
    expect(favorViews(at(state, errand!, steps.length))).toMatchObject([
      { id: errand!.id, hint: '', status: 'done' },
    ])
  })
})
