import type { Room, TileKind } from '../types'

/** What a search for a way needs to know. */
export interface Ground {
  width: number
  /**
   * 1 where the player may stand, 2 where they swim, 3 for stairs. 0 for
   * everything that is in the way, such as locked doors.
   */
  walk: Uint8Array
  /** The tiles of all stairs, with the tile where each of them comes out. */
  stairs: ReadonlyMap<number, number>
  /** The first tile that is out of bounds. All those after it are, too. */
  end?: number
}

export interface Lookup extends Ground {
  /** Index into ship.rooms plus 1, or 0. Inner rooms win over the deck. */
  room: Uint16Array
  /** The tiles of locked doors, with the room behind each. */
  locked: ReadonlyMap<number, Room>
}

/** What stays the same while people walk about and things turn up. */
export interface Plan extends Lookup {
  tiles: readonly TileKind[]
  /** The tiles of all doors, with the rooms beside each. */
  doors: ReadonlyMap<number, readonly Room[]>
}
