import { makeRng } from '../rng'
import { PRIVATE } from './constants'
import type { Room } from '../types'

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
