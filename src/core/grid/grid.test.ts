/** @jest-environment node */
import {
  canStep,
  distances,
  isOnTheWay,
  isWalkable,
  lookup,
  roomsBeside,
  roomsInSight,
  stepFrom,
} from './grid'
import type {
  GameState,
  Npc,
  Room,
  RoomKind,
  Ship,
  Spot,
  TileKind,
} from '../types'

const room = (kind: RoomKind, id: string, [x, y, w, h]: number[]) =>
  ({ id, kind, x, y, w, h }) as Room

/** Two corridors that cross, and a cabin with its door at 5, 1. */
const ship = {
  rooms: [
    room('outerDeck', 'deck', [0, 0, 7, 5]),
    room('corridor', 'long', [0, 2, 7, 1]),
    room('corridor', 'short', [3, 0, 1, 5]),
    room('cabin', 'cabin', [5, 0, 2, 1]),
  ],
} as Ship

/** One row of tiles, with a pool of two tiles in the middle. */
const row: TileKind[] = ['sea', 'deck', 'pool', 'pool', 'deck', 'sea']
const poolDeck = {
  ship: {
    width: row.length,
    height: 1,
    tiles: row,
    rooms: [] as Room[],
    stairs: [] as Ship['stairs'],
    props: [] as Ship['props'],
    npcs: [] as Ship['npcs'],
  },
  conditions: [] as GameState['conditions'],
  sys: { flags: {} },
} as GameState

/** Two decks. Somebody at 1, 1 faces the stairs that come out at 1, 4. */
const tower = (...people: Spot[]) =>
  ({
    player: { x: 1, y: 1, facing: 'up' },
    ship: {
      width: 3,
      height: 5,
      tiles: [
        ['wall', 'stairsDown', 'wall'],
        ['wall', 'floor', 'wall'],
        ['sea', 'sea', 'sea'],
        ['wall', 'stairsUp', 'wall'],
        ['wall', 'floor', 'floor'],
      ].flat() as TileKind[],
      rooms: [] as Room[],
      stairs: [
        { x: 1, y: 0, to: { x: 1, y: 4 } },
        { x: 1, y: 3, to: { x: 1, y: 1 } },
      ],
      props: [] as Ship['props'],
      npcs: people.map(spot => spot as Npc),
    },
    conditions: [] as GameState['conditions'],
    sys: { flags: {} },
  }) as GameState

describe('grid', () => {
  it('leads up the stairs, and on from the other end of them', () => {
    const { ship } = tower()
    expect(stepFrom(ship, { x: 1, y: 1 }, 'up')).toEqual({ x: 1, y: 4 })
    expect(stepFrom(ship, { x: 1, y: 1 }, 'down')).toEqual({ x: 1, y: 2 })
    expect(stepFrom(ship, { x: 1, y: 4 }, 'up')).toEqual({ x: 1, y: 1 })
    const steps = distances(lookup(ship), 4)
    expect([...steps].slice(12)).toEqual([-1, 1, 2])
    expect(isWalkable(tower(), 1, 0)).toBe(false)
  })

  it('closes stairs only if nobody can step aside at the end', () => {
    const end = { x: 1, y: 4 }
    expect(canStep(tower(), 'up')).toBe(true)
    expect(canStep(tower(end), 'up')).toBe(true)
    expect(canStep(tower(end, { x: 2, y: 4 }), 'up')).toBe(false)
    expect(canStep(tower(), 'down')).toBe(false)
  })

  it('lets the player into the water, but leads nobody there', () => {
    const tiles = row.map((_, x) => x)
    const canGo = tiles.map(x => isWalkable(poolDeck, x, 0))
    expect(canGo).toEqual([false, true, true, true, true, false])

    const goesOn = tiles.map(x =>
      isOnTheWay(poolDeck, { x, y: 0 }, { x: x + 1, y: 0 }),
    )
    expect(goesOn).toEqual([true, false, true, true, false, false])

    const ground = {
      width: row.length,
      walk: Uint8Array.from([0, 1, 2, 2, 1, 0]),
      stairs: new Map<number, number>(),
    }
    expect([...distances(ground, 1)]).toEqual([-1, 0, -1, -1, -1, -1])
    expect([...distances(ground, 2)]).toEqual([-1, 1, 0, 1, 2, -1])
  })

  it.each([
    ['a doorway shows both sides', 5, 1, ['long', 'cabin']],
    ['a crossing shows all ways', 3, 2, ['long', 'short']],
    ['so does the tile before it', 2, 2, ['long', 'short']],
    ['the one before that does not', 1, 2, ['long']],
    ['the open deck is no room', 0, 4, []],
  ])('%s', (_, x, y, ids) => {
    expect(roomsBeside(ship, x, y).map(({ id }) => id)).toEqual(ids)
  })

  it.each([
    ['a corridor shows those that it opens into', 1, 2, ['long', 'short']],
    ['so does a doorway to it', 5, 1, ['long', 'short', 'cabin']],
    ['a cabin only shows itself', 6, 0, ['cabin']],
  ])('%s', (_, x, y, ids) => {
    expect(roomsInSight(ship, x, y).map(({ id }) => id)).toEqual(ids)
  })
})
