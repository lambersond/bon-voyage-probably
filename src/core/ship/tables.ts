import type { Room } from '../types'
import type { Builder } from './builder'

export const areaOf = (room: Room) => room.w * room.h

/** Tables with chairs beside them, from the middle of the room outwards. */
export function addTables(b: Builder, room: Room, count: number) {
  let left = count
  for (const i of b.spots(room).toReversed()) {
    if (left <= 0) break
    if (!b.canBlock(i)) continue
    b.put('table', i, room)
    left--
    for (const n of [i - 1, i + 1]) {
      if (b.isFree(n) && !b.used[n] && b.tiles[n] === b.tiles[i]) {
        b.put('chair', n, room, false)
      }
    }
  }
}
