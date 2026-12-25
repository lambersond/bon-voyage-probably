import type { Room } from '../types'

export interface Lookup {
  /** 1 where the player may stand, 2 where they swim. 0 for locked doors. */
  walk: Uint8Array
  /** Index into ship.rooms plus 1, or 0. Inner rooms win over the deck. */
  room: Uint8Array
  /** The tiles of locked doors, with the room behind each. */
  locked: ReadonlyMap<number, Room>
}
