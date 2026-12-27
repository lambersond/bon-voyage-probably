/** @jest-environment node */
import { deckAt, depthOf, doorsTo, tileAt } from '../grid'
import { addLowerDecks, generateMainDeck, generateShip } from './generate-ship'
import { buildMainDeck } from './main-deck'
import { validateShip } from './validate-ship'
import type { Ship } from '../types'

const SEEDS = 3000
/** Every so many of them get their lower decks, too. */
const EACH = 10

/** What a player would notice: where the rooms are. */
const plan = (s: Ship) =>
  s.rooms
    .filter(r => r.kind !== 'cabin' && r.kind !== 'outerDeck')
    .map(r => `${r.kind}:${r.x},${r.y},${r.w}x${r.h}`)
    .toSorted()
    .join('|')

/** Share of the tiles, sea aside, that two ships have in common. */
function sharedTiles(a: Ship, b: Ship): number {
  let shared = 0
  let land = 0
  for (let y = 0; y < Math.min(a.height, b.height); y++) {
    for (let x = 0; x < Math.min(a.width, b.width); x++) {
      const tile = tileAt(a, x, y)
      const other = tileAt(b, x, y)
      if (tile === 'sea' && other === 'sea') continue
      land++
      if (tile === other) shared++
    }
  }
  return shared / land
}

describe('generateShip', () => {
  it(`builds ${SEEDS} valid ships without the fallback`, () => {
    const broken: string[] = []
    let worst = 0
    const plans = new Set<string>()
    for (let i = 0; i < SEEDS; i++) {
      const { ship, attempts } = buildMainDeck(`ship-${i}`, 9)
      const whole = i % EACH === 0 ? addLowerDecks(ship) : ship
      if (validateShip(whole).length > 0) broken.push(ship.seed)
      worst = Math.max(worst, attempts)
      plans.add(plan(ship))
    }
    expect(broken).toEqual([])
    expect(worst).toBeLessThanOrEqual(150)
    expect(plans.size).toBe(SEEDS)
  })

  it('gives different seeds clearly different layouts', () => {
    const ships = Array.from({ length: 60 }, (_, i) =>
      generateMainDeck(`d${i}`),
    )
    const shares = ships.flatMap((ship, i) =>
      ships.slice(i + 1).map(other => sharedTiles(ship, other)),
    )
    const mean = shares.reduce((sum, share) => sum + share, 0) / shares.length
    expect(mean).toBeLessThan(0.6)
  })

  it('locks three in four crew rooms and cabins of other people', () => {
    const rooms = Array.from({ length: 400 }, (_, i) =>
      generateShip(`lock-${i}`),
    ).flatMap(ship => ship.rooms)
    const locked = rooms.filter(r => r.locked)
    const kinds = new Set(locked.map(r => r.kind))
    expect([...kinds].toSorted()).toEqual([
      'bridge',
      'bunks',
      'cabin',
      'control',
      'crew',
      'stores',
    ])
    for (const kind of kinds) {
      const share =
        locked.filter(r => r.kind === kind).length /
        rooms.filter(r => r.kind === kind).length
      expect(share).toBeGreaterThan(0.7)
      expect(share).toBeLessThan(0.8)
    }
  })

  it('has no Cabin 212, which somebody aboard is looking for', () => {
    const names = Array.from({ length: 60 }, (_, i) => generateShip(`d${i}`))
      .flatMap(ship => ship.rooms)
      .map(room => room.name)
    expect(names).not.toContain('Cabin 212')
  })

  it('has a name for a restroom only once, for hints about it', () => {
    const twice = Array.from({ length: 60 }, (_, i) =>
      generateShip(`d${i}`),
    ).filter(({ decks, rooms }) => {
      const names = rooms.flatMap(r => (r.kind === 'restroom' ? r.name : []))
      return new Set(names).size < Math.max(names.length, decks.length)
    })
    expect(twice.map(({ seed }) => seed)).toEqual([])
  })

  it('has a sign on every door of the crew in the restricted area', () => {
    const doors = Array.from({ length: 20 }, (_, i) =>
      generateShip(`d${i}`),
    ).flatMap(ship =>
      ship.rooms
        .filter(r => r.locked && depthOf(deckAt(ship, r)) > 0)
        .flatMap(r => doorsTo(ship, r.id).map(at => ship.tiles[at])),
    )
    expect(new Set(doors)).toEqual(new Set(['crewDoor']))
  })

  it('has a fallback that is itself valid', () => {
    const { ship } = buildMainDeck('harbor-master', 9)
    expect(validateShip(ship)).toEqual([])
  })

  it('is the same every time and survives JSON', () => {
    const a = generateShip('twice')
    expect(generateShip('twice')).toEqual(a)
    const json = JSON.stringify(a)
    expect(JSON.parse(json)).toEqual(a)
  })
})
