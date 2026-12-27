/** @jest-environment node */
import { createGame } from '../engine'
import { distances, isOnMainDeck, lookup, stepsBeside, tileOf } from '../grid'
import { ITEMS } from '../items'
import { generateMainDeck, validateShip } from '../ship'
import { AT_HOME, BROKEN, GIFT_COUNT, GIFTS, LOST } from './constants'
import { drawFavors } from './draw-favors'
import type { Prop, Ship } from '../types'

const DAYS = Array.from({ length: 300 }, (_, n) => {
  const seed = `favors-${n}`
  const { ship, favors } = drawFavors(seed, generateMainDeck(seed))
  const [lost, broken, gifts] = favors
  const room = (id: string) => ship.rooms.find(r => r.id === id)!
  const things = ship.props.filter(p => p.item)
  return {
    seed,
    ship,
    lost: lost!,
    broken: broken!,
    gifts: gifts!,
    row: LOST[lost!.id]!,
    room,
    things,
    around: things.filter(p => room(p.roomId).kind !== 'cabin'),
  }
})
type Day = (typeof DAYS)[number]

const seedsWhere = (test: (day: Day) => boolean) =>
  DAYS.filter(day => test(day)).map(({ seed }) => seed)

const inReach = (ship: Ship, spots: readonly Prop[]) => {
  const { spawn, width } = ship
  const dist = distances(lookup(ship), tileOf(ship, spawn))
  return spots.every(spot => {
    const at = tileOf(ship, spot)
    return dist[at]! > 0 || stepsBeside(dist, width, at) >= 0
  })
}

const qualityOf = ({ item }: Prop) => ITEMS[item!].quality!

describe('drawFavors', () => {
  it('draws something lost, something broken and three gifts', () => {
    expect(
      seedsWhere(
        ({ broken, gifts, lost, row }) =>
          lost.wants[0] !== ITEMS[row.item].quality ||
          broken.wants[0] !== BROKEN[broken.id]!.needs ||
          new Set(gifts.wants).size !== GIFT_COUNT,
      ),
    ).toEqual([])
  })

  it('has two people aboard ask, each for one thing', () => {
    expect(
      seedsWhere(({ gifts, row, ship }) => {
        const owners = new Set([row.owner, GIFTS[gifts.id]!.owner])
        return ship.npcs.filter(n => owners.has(n.id)).length !== 2
      }),
    ).toEqual([])
  })

  it('has no other use for what is lost', () => {
    expect(
      seedsWhere(({ broken, gifts, lost }) =>
        [...broken.wants, ...gifts.wants].includes(lost.wants[0]!),
      ),
    ).toEqual([])
  })

  it('leaves the choice, on many days, what to mend and what to give', () => {
    const torn = DAYS.filter(d => d.gifts.wants.includes(d.broken.wants[0]!))
    expect(torn.length).toBeGreaterThan(DAYS.length / 2)
    expect(torn.length).toBeLessThan(DAYS.length)
  })

  it('leaves one thing of every quality around, in reach', () => {
    const qualities = Object.keys(AT_HOME).toSorted()
    expect(
      seedsWhere(({ around, lost, ship }) => {
        const found = around.map(p => qualityOf(p)).toSorted()
        const wanted = [...new Set([...qualities, ...lost.wants])].toSorted()
        return found.join(' ') !== wanted.join(' ') || !inReach(ship, around)
      }),
    ).toEqual([])
  })

  it('leaves something for a gift in the cabin of the player', () => {
    expect(
      seedsWhere(({ around, gifts, room }) => {
        const home = around.filter(p => room(p.roomId).kind === 'playerCabin')
        return home.length !== 1 || !gifts.wants.includes(qualityOf(home[0]!))
      }),
    ).toEqual([])
  })

  it('loses things where their owner is not', () => {
    expect(
      seedsWhere(({ around, lost, row, ship }) => {
        const owner = ship.npcs.find(n => n.id === row.owner)!
        const thing = around.find(p => p.item === row.item)!
        return thing.roomId !== lost.roomId || thing.roomId === owner.roomId
      }),
    ).toEqual([])
  })

  it('breaks one thing that the player can get to', () => {
    expect(
      seedsWhere(({ broken, ship }) => {
        const found = ship.props.filter(p => p.isBroken)
        return (
          found.length !== 1 ||
          found[0]!.kind !== BROKEN[broken.id]!.prop ||
          !inReach(ship, found)
        )
      }),
    ).toEqual([])
  })

  it('gives keys to a locked cabin with a secret and nobody in it', () => {
    const withKeys = DAYS.filter(({ row }) => row.secret)
    expect(withKeys.length).toBeGreaterThan(100)
    const bad = withKeys.filter(({ broken, lost, room, row, ship, things }) => {
      const cabin = room(lost.cabinId!)
      const inside = ship.props.filter(p => p.roomId === cabin.id)
      const [thing, ...others] = things.filter(p => p.roomId === cabin.id)
      const isTwice = things.filter(p => p.item === thing!.item).length > 1
      return (
        !cabin.locked ||
        ship.npcs.some(n => n.roomId === cabin.id) ||
        !inside.some(p => p.kind === row.secret!.props) ||
        others.length > 0 ||
        isTwice ||
        qualityOf(thing!) !== BROKEN[broken.id]!.needs
      )
    })
    expect(bad.map(({ seed }) => seed)).toEqual([])
  })

  it('keeps to the deck where the day begins, on a ship with many', () => {
    const astray = DAYS.slice(0, 60).filter(({ seed, things }) => {
      const { ship } = createGame(seed)
      const found = ship.props.filter(p => p.item)
      return (
        found.length !== things.length ||
        found.some(p => !isOnMainDeck(ship, p))
      )
    })
    expect(astray.map(({ seed }) => seed)).toEqual([])
  })

  it('leaves a ship as good as it was', () => {
    expect(seedsWhere(({ ship }) => validateShip(ship).length > 0)).toEqual([])
  })

  it('draws every favor sooner or later', () => {
    const drawn = new Set(
      DAYS.flatMap(d => [d.lost.id, d.broken.id, d.gifts.id]),
    )
    const all = Object.keys({ ...LOST, ...BROKEN, ...GIFTS })
    expect([...drawn].toSorted()).toEqual(all.toSorted())
  })
})
