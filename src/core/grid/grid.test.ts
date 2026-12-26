/** @jest-environment node */
import { distances, isOnTheWay, isWalkable, roomsBeside } from './grid'
import type { GameState, Room, RoomKind, Ship, TileKind } from '../types'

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
    props: [] as Ship['props'],
    npcs: [] as Ship['npcs'],
  },
  conditions: [] as GameState['conditions'],
  sys: { flags: {} },
} as GameState

describe('grid', () => {
  it('lets the player into the water, but leads nobody there', () => {
    const tiles = row.map((_, x) => x)
    const canGo = tiles.map(x => isWalkable(poolDeck, x, 0))
    expect(canGo).toEqual([false, true, true, true, true, false])

    const goesOn = tiles.map(x =>
      isOnTheWay(poolDeck, { x, y: 0 }, { x: x + 1, y: 0 }),
    )
    expect(goesOn).toEqual([true, false, true, true, false, false])

    const walk = Uint8Array.from([0, 1, 2, 2, 1, 0])
    expect([...distances(walk, row.length, 1)]).toEqual([-1, 0, -1, -1, -1, -1])
    expect([...distances(walk, row.length, 2)]).toEqual([-1, 1, 0, 1, 2, -1])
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
})
