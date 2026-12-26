import { PALETTE } from '@/game/atlas'
import type { RoomKind, TileKind } from '@/core'

/** Canvas pixels per tile. */
export const PX = 10

/** Floor colors by room, on the plan and in its legend. */
export const FLOORS: Record<RoomKind, string> = {
  playerCabin: PALETTE.Y,
  cabin: PALETTE.c,
  corridor: PALETTE.W,
  buffet: PALETTE.O,
  bar: PALETTE.M,
  pool: PALETTE.p,
  medical: PALETTE.l,
  muster: PALETTE.P,
  theatre: PALETTE.V,
  shop: PALETTE.T,
  restroom: PALETTE.a,
  bridge: PALETTE.b,
  crew: PALETTE.g,
  outerDeck: PALETTE.p,
}

/** The floor of a room that the player has not seen, and a door that is shut. */
export const UNKNOWN = PALETTE.G
export const LOCKED = PALETTE.R

/** Has a dark edge, because the medical center is just as green. */
export const ZOMBIE = PALETTE.l

/** Tiles that look the same in every room. */
export const TILES: Partial<Record<TileKind, string>> = {
  sea: PALETTE.D,
  hull: PALETTE.W,
  railing: PALETTE.W,
  deck: PALETTE.p,
  pool: PALETTE.t,
  wall: PALETTE.K,
  door: PALETTE.W,
  crewDoor: PALETTE.W,
}

/** What a room is for, in player words. */
export const PURPOSE: Partial<Record<RoomKind, string>> = {
  playerCabin: 'Home. Be here by midnight',
  buffet: 'Buffet',
  bar: 'Bar',
  pool: 'Pool',
  medical: 'Doctor',
  muster: 'Muster station',
  theatre: 'Theater',
  shop: 'Gift shop',
  restroom: 'Toilets and soap',
  bridge: 'Captain',
  crew: 'Keep out',
}

/** Rooms that get a number, in the order of the legend. */
export const LISTED: RoomKind[] = [
  'playerCabin',
  'muster',
  'buffet',
  'bar',
  'pool',
  'theatre',
  'shop',
  'restroom',
  'medical',
  'bridge',
  'crew',
]
