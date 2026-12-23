import type { RoomKind, Ship, SpriteKind } from '../types'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Need {
  kind: RoomKind
  /** Fewest floor tiles that hold the furniture and people. */
  area: number
  /** Shortest side along the corridor. */
  side: number
}

export interface Strip extends Rect {
  /** Rooms are laid out left to right, otherwise top to bottom. */
  across: boolean
}

/** A cross passage, by where it starts and how wide it is. */
export interface Cut {
  u: number
  w: number
}

export interface Slot {
  strip: Strip
  depth: number
  left: number
  rooms: { kind: RoomKind; size: number }[]
}

export interface Role {
  id: string
  sprite: SpriteKind
  staff: boolean
  rooms: RoomKind[]
  names: readonly string[]
}

export type PoolPlace = 'end' | 'middle'

/** Where the large parts of the ship go. */
export interface Layout {
  /** Space for rooms between the corridors. */
  strips: Strip[]
  pool: Rect
  /** Column where the bridge starts. */
  bridgeX: number
}

/** A finished ship with the way from the player's cabin to everywhere. */
export interface Survey {
  ship: Ship
  /** 1 where the player may stand. */
  walk: Uint8Array
  /** Steps from the spawn, -1 where there is no way. */
  dist: Int16Array
}
