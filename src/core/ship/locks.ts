import { makeRng } from '../rng'
import type { Room, RoomKind } from '../types'

/** Crew areas and the cabins of other people. Where they work stays open. */
export const PRIVATE: ReadonlySet<RoomKind> = new Set<RoomKind>([
  'cabin',
  'crew',
  'bridge',
  'bunks',
  'stores',
  'control',
])

/** How many of them are locked, in percent. */
const LOCKED = 75

/** The locks have random draws of their own, so they do not move any walls. */
export function lockRooms(rooms: readonly Room[], seed: string): Room[] {
  const r = makeRng(`${seed}|locks`)
  return rooms.map(room =>
    PRIVATE.has(room.kind) && r.chance(LOCKED)
      ? { ...room, locked: true }
      : room,
  )
}
