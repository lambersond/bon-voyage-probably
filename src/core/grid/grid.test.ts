/** @jest-environment node */
import { roomsBeside } from './grid'
import type { Room, RoomKind, Ship } from '../types'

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

describe('grid', () => {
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
