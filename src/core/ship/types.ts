import type { Rng } from '../rng'
import type { RoomKind, Ship, SpriteKind, TileKind } from '../types'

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

/** What becomes of space that is left over, of so many tiles. */
export type Filler = (r: Rng, area: number) => RoomKind

export interface Strip extends Rect {
  /** Rooms are laid out left to right, otherwise top to bottom. */
  across: boolean
}

export interface BlockStyle {
  /** What lies in the corridors. */
  floor: TileKind
  /** Whether there is no other way from one corridor to the next. */
  isClosed: boolean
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

/** What a deck below the main one is made of, on every ship. */
export interface DeckRow {
  number: number
  name: string
  /** What lies in the corridors. */
  floor: TileKind
  /** Rooms it always has, hardest to place first. */
  needs: readonly Need[]
  /** What becomes of the space that is left over. */
  fill: readonly RoomKind[]
  people: readonly Role[]
}

export interface DeckPlan extends DeckRow {
  bowRight: boolean
}

export interface Role {
  id: string
  /** Only aboard if this person is. */
  follows?: string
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
